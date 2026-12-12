const r = require('express').Router(), db = require('../db'), crypto = require('crypto');
const { send } = require('../mailer'), { auth } = require('../middleware/auth'), { BOOKINGS, withMeals } = require('../queries'), { today, okDate, left, booked } = require('../seats');
const departures = require('../departures');
const food = require('../food');
const rules = require('../rules');
const getTripDay = require('../tripDay');
const bad = m => Object.assign(new Error(m), { status: 400 });

// Prices and seat counts are worked out here on the server, never trusted from the browser.
async function price(b, exceptBookingId = 0) {
  const persons = +b.persons, nights = +b.nights, date = b.travel_date || null;
  if (!Number.isInteger(persons) || !Number.isInteger(nights) || persons < 1 || nights < 1) throw bad('Travellers and nights must be whole numbers, at least 1');
  if (date && !okDate(date)) throw bad('Choose a travel date from today onward');
  const startDistrictId = Number(b.start_district_id), destinationDivisionId = Number(b.destination_division_id);
  const packageId = Number(b.package_id);
  const startDistrict = await db.prepare('select id from districts where id = ?').get(startDistrictId);
  const selectedPackage = await db.prepare('select id, division_id from packages where id = ?').get(packageId);
  if (!startDistrict || !selectedPackage || selectedPackage.division_id !== destinationDivisionId) {
    throw bad('Choose a valid starting district, destination and tour package');
  }
  const finalStop = await db.prepare('select stop_name from package_stops where package_id = ? order by stop_order desc limit 1').get(packageId);
  if (!finalStop) throw bad('This tour package has no final stop configured');
  const route = await db.prepare('select distance_km from route_distances where start_district_id = ? and package_id = ?')
    .get(startDistrictId, packageId);
  if (!route) throw bad('The distance for this route is not set yet. Please ask an administrator to add it.');
  const t = await db.prepare('select * from transports where id = ?').get(b.transport_id);
  const room = await db.prepare('select * from hotel_rooms where id = ?').get(b.room_id);
  if (!t || !room) throw bad('Choose a transport and a hotel room');
  const transportType = String(t.type).trim().toLowerCase();
  if (!['ac', 'non-ac'].includes(transportType)) throw bad('This transport must be marked AC or Non-AC in the catalog');
  const departureTime = departures.isAvailable(b.departure_time) ? b.departure_time : null;
  const seats = date ? await left(t, date, departureTime, exceptBookingId) : t.capacity;
  if (persons > seats) throw bad(seats ? `Only ${seats} seats are left on this vehicle for that date` : 'This vehicle is full on that date. Pick another date or vehicle');
  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snacks'];
  const plan = Array.from({ length: Math.min(nights, 7) }, (_, day) =>
    Object.fromEntries(mealTypes.map(type => {
      const raw = b.meal_plan?.[day]?.[type];
      if (raw === undefined || raw === null || raw === '') return [type, null];
      const id = Number(raw);
      if (!Number.isInteger(id) || id < 1) throw bad(`Choose a valid ${type} item`);
      return [type, id];
    })));
  const portions = plan.map((day, index) => Object.fromEntries(mealTypes.map(type => {
    if (!day[type]) return [type, 0];
    const raw = b.meal_plan?.[index]?.[`${type}_persons`];
    const count = raw === undefined ? persons : Number(raw);
    if (!Number.isInteger(count) || count < 1 || count > persons) {
      throw bad(`The number of people eating ${type} must be a whole number from 1 to ${persons}`);
    }
    return [type, count];
  })));
  const mealIds = [...new Set(plan.flatMap(day => mealTypes.slice(0, 3).map(type => day[type]).filter(Boolean)))];
  const snackIds = [...new Set(plan.map(day => day.snacks).filter(Boolean))];
  const mealItems = mealIds.length
    ? await db.prepare(`select id, meal_type, name, price, image_url from meal_items where id in (${mealIds.map(() => '?').join()})`).all(...mealIds)
    : [];
  const snackItems = snackIds.length
    ? await db.prepare(`select id, name, price, image_url from snack_items where id in (${snackIds.map(() => '?').join()})`).all(...snackIds)
    : [];
  if (mealItems.length !== mealIds.length || snackItems.length !== snackIds.length || mealItems.some(item => plan.some(day =>
    mealTypes.slice(0, 3).some(type => day[type] === item.id && type !== item.meal_type)))) {
    throw bad('One of the selected meal items is invalid');
  }
  let selectedMeals = plan.flatMap((day, index) => mealTypes.flatMap(type => {
    const item = (type === 'snacks' ? snackItems : mealItems).find(x => x.id === day[type]);
    return item ? [{ day: index + 1, type, id: item.id, name: item.name, price: item.price,
      persons: portions[index][type] }] : [];
  }));
  let mealBreakdown = Object.fromEntries(mealTypes.map(type => [
    type,
    selectedMeals.filter(item => item.type === type).reduce((sum, item) => sum + item.price * item.persons, 0),
  ]));
  let mealPersonCounts = Object.fromEntries(mealTypes.map(type => [
    type,
    selectedMeals.filter(item => item.type === type).reduce((sum, item) => sum + item.persons, 0),
  ]));
  let mealDays = plan.filter(day => mealTypes.some(type => day[type])).length;
  if (Array.isArray(b.food_orders)) {
    selectedMeals = await food.validateOrders(packageId, persons, nights, b.food_orders);
    mealBreakdown = Object.fromEntries(food.TYPES.map(type => [
      type, selectedMeals.filter(item => item.meal_type === type).reduce((sum, item) => sum + item.price * item.quantity, 0),
    ]));
    mealPersonCounts = Object.fromEntries(food.TYPES.map(type => [
      type, new Set(selectedMeals.filter(item => item.meal_type === type).map(item => item.person_number)).size,
    ]));
    mealDays = new Set(selectedMeals.map(item => item.day)).size;
  }
  const meal = Object.values(mealBreakdown).reduce((sum, value) => sum + value, 0);
  const totals = rules.price({
    distanceKm: route.distance_km,
    costPerPerson: t.cost_per_person,
    transportType,
    persons,
    roomPricePerNight: room.price_per_night,
    roomCapacity: room.capacity,
    nights,
    meal,
    seatsLeft: seats,
  });
  return {
    distanceKm: route.distance_km, ...totals, finalStop: finalStop.stop_name, meal,
    mealBreakdown, mealPersonCounts, selectedMeals, mealDays, persons, nights, seats_left: seats, plan,
  };
}

r.post('/quote', auth, async (q, res) => {
  const bookingId = Number(q.body.booking_id) || 0;
  if (bookingId && !await db.prepare("select id from bookings where id=? and user_id=? and status!='cancelled'")
    .get(bookingId, q.user.id)) throw bad('Booking not found');
  const result = await price(q.body, bookingId);
  if (!bookingId && result.selectedMeals.some(item => item.day !== 1)) {
    throw bad('A new booking can include Day 1 meals only. Order later days during your tour.');
  }
  res.json(result);
});

r.get('/availability', auth, async (q, res) => {
  if (!okDate(q.query.date)) throw bad('Choose a travel date from today onward');
  const departureTime = q.query.departure_time || null;
  if (departureTime && !departures.isAvailable(departureTime)) throw bad('Choose a departure time from the available schedule');
  const bookingId = Number(q.query.booking_id) || 0;
  if (bookingId && !await db.prepare("select id from bookings where id=? and user_id=? and status!='cancelled'")
    .get(bookingId, q.user.id)) throw bad('Booking not found');
  const transports = await db.prepare('select * from transports').all();
  res.json(await Promise.all(transports.map(async t => ({
    id: t.id, capacity: t.capacity,
    left: await left(t, q.query.date, departureTime, bookingId),
    booked_seats: departureTime ? await booked(t, q.query.date, departureTime, bookingId) : [],
  }))));
});

r.post('/', auth, async (q, res) => {
  const b = q.body;
  if (!okDate(b.travel_date)) throw bad('Choose a travel date from today onward');
  if (typeof b.departure_time !== 'string' || !departures.isAvailable(b.departure_time)) throw bad('Choose a departure time from the available schedule');
  const p = await price(b);
  if (p.selectedMeals.some(item => item.day !== 1)) {
    throw bad('A new booking can include Day 1 meals only. Order later days during your tour.');
  }
  const seatNumbers = b.seat_numbers;
  const transport = await db.prepare('select capacity from transports where id = ?').get(b.transport_id);
  if (!Array.isArray(seatNumbers) || seatNumbers.length !== p.persons
    || seatNumbers.some(number => !Number.isInteger(number) || number < 1 || number > transport.capacity)
    || new Set(seatNumbers).size !== seatNumbers.length) {
    throw bad('Select a different seat for each traveller');
  }
  try {
    const row = await db.transaction(async () => {
      await db.lock(`${b.transport_id}:${b.travel_date}:${b.departure_time}`);
      const transport = await db.prepare('select * from transports where id = ?').get(b.transport_id);
      const occupied = new Set(await booked(transport, b.travel_date, b.departure_time));
      if (seatNumbers.some(number => occupied.has(number))) throw bad('One or more selected seats were just booked. Choose available seats and try again');
      let code;
      do code = 'CUST' + crypto.randomInt(100000, 999999);
      while (await db.prepare('select 1 from bookings where customer_code = ?').get(code));
      const i = await db.prepare(`insert into bookings(customer_code,user_id,start_district_id,destination_division_id,package_id,
        transport_id,transport_persons,room_id,hotel_persons,nights,meal_persons,meal_days,
        distance_km,transport_cost,hotel_cost,meal_cost,total,discount,final_total,travel_date,departure_time) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) returning id`)
        .run(code, q.user.id, b.start_district_id, b.destination_division_id, b.package_id || null,
          b.transport_id, p.persons, b.room_id, p.persons, p.nights, p.persons, p.mealDays,
          p.distanceKm, p.transport, p.hotel, p.meal, p.total, p.discount, p.final_total, b.travel_date, b.departure_time);
      const saveMeal = db.prepare('insert into booking_meal_selections(booking_id,day,meal_type,meal_item_id,persons) values(?,?,?,?,?)');
      const saveSnack = db.prepare('insert into booking_snack_selections(booking_id,day,snack_item_id,persons) values(?,?,?,?)');
      const saveFood = db.prepare(`insert into booking_food_orders(
        booking_id,day,meal_type,person_number,restaurant_id,menu_item_id,quantity) values(?,?,?,?,?,?,?)`);
      for (const item of p.selectedMeals) {
        if (item.restaurant_id) await saveFood.run(i.lastInsertRowid, item.day, item.meal_type, item.person_number,
          item.restaurant_id, item.menu_item_id, item.quantity);
        else if (item.type === 'snacks') await saveSnack.run(i.lastInsertRowid, item.day, item.id, item.persons);
        else await saveMeal.run(i.lastInsertRowid, item.day, item.type, item.id, item.persons);
      }
      const saveSeat = db.prepare('insert into booking_seats(booking_id,seat_number) values(?,?)');
      for (const number of seatNumbers) await saveSeat.run(i.lastInsertRowid, number);
      return { id: i.lastInsertRowid };
    })();
    res.status(201).json(row);
  } catch (error) {
    if (error.status) throw error;
    console.error('Could not save booking:', error);
    throw Object.assign(new Error('Could not save this booking. Please check your details and try again.'), { status: 500 });
  }
});

r.put('/:id', auth, async (q, res) => {
  const bookingId = Number(q.params.id), b = q.body;
  if (!Number.isInteger(bookingId) || bookingId < 1) throw bad('Booking not found');
  if (!okDate(b.travel_date) || b.travel_date <= today()) throw bad('Choose a future travel date to edit this booking');
  if (typeof b.departure_time !== 'string' || !departures.isAvailable(b.departure_time)) {
    throw bad('Choose a departure time from the available schedule');
  }
  const seatNumbers = b.seat_numbers;
  try {
    await db.transaction(async () => {
      const current = await db.prepare('select * from bookings where id=? and user_id=? for update')
        .get(bookingId, q.user.id);
      if (!current || !['pending', 'confirmed'].includes(current.status)) throw bad('Booking not found or cannot be edited');
      if (current.travel_date <= today()) throw bad('A trip that has already started cannot be edited');
      const lockKeys = [
        `${current.transport_id}:${current.travel_date}:${current.departure_time || ''}`,
        `${b.transport_id}:${b.travel_date}:${b.departure_time}`,
      ];
      for (const key of [...new Set(lockKeys)].sort()) await db.lock(key);

      const preserveExistingMeals = b.preserve_existing_meals === true
        && Number(b.package_id) === current.package_id
        && Number(b.nights) === current.nights
        && Number(b.persons) === current.transport_persons;
      const p = await price(preserveExistingMeals ? { ...b, food_orders: [] } : b, bookingId);
      if (!preserveExistingMeals && p.selectedMeals.some(item => item.day !== 1)) {
        throw bad('Before your tour starts, booking changes can include Day 1 meals only.');
      }
      if (preserveExistingMeals) {
        p.meal = current.meal_cost;
        p.mealDays = current.meal_days;
        p.total = p.transport + p.hotel + p.meal;
        p.discount = rules.discount(p.total);
        p.final_total = p.total - p.discount;
        p.selectedMeals = null;
      }
      const transport = await db.prepare('select capacity from transports where id=?').get(b.transport_id);
      if (!Array.isArray(seatNumbers) || seatNumbers.length !== p.persons
        || seatNumbers.some(number => !Number.isInteger(number) || number < 1 || number > transport.capacity)
        || new Set(seatNumbers).size !== seatNumbers.length) {
        throw bad('Select a different seat for each traveller');
      }
      const occupied = new Set(await booked(transport, b.travel_date, b.departure_time, bookingId));
      if (seatNumbers.some(number => occupied.has(number))) {
        throw bad('One or more selected seats were just booked. Choose available seats and try again');
      }

      await db.prepare(`update bookings set start_district_id=?,destination_division_id=?,package_id=?,
        transport_id=?,transport_persons=?,room_id=?,hotel_persons=?,nights=?,meal_persons=?,meal_days=?,
        distance_km=?,transport_cost=?,hotel_cost=?,meal_cost=?,total=?,discount=?,final_total=?,
        travel_date=?,departure_time=? where id=?`)
        .run(b.start_district_id, b.destination_division_id, b.package_id, b.transport_id, p.persons,
          b.room_id, p.persons, p.nights, p.persons, p.mealDays, p.distanceKm, p.transport, p.hotel,
          p.meal, p.total, p.discount, p.final_total, b.travel_date, b.departure_time, bookingId);
      if (p.selectedMeals) {
        await db.prepare('delete from booking_food_orders where booking_id=?').run(bookingId);
        await db.prepare('delete from booking_meal_selections where booking_id=?').run(bookingId);
        await db.prepare('delete from booking_snack_selections where booking_id=?').run(bookingId);
        await db.prepare('delete from booking_meals where booking_id=?').run(bookingId);
        await db.prepare('delete from booking_meal_days where booking_id=?').run(bookingId);
      }
      await db.prepare('delete from booking_seats where booking_id=?').run(bookingId);
      for (const item of p.selectedMeals || []) {
        if (item.restaurant_id) {
          await db.prepare(`insert into booking_food_orders(
            booking_id,day,meal_type,person_number,restaurant_id,menu_item_id,quantity) values(?,?,?,?,?,?,?)`)
            .run(bookingId, item.day, item.meal_type, item.person_number, item.restaurant_id,
              item.menu_item_id, item.quantity);
        } else if (item.type === 'snacks') {
          await db.prepare('insert into booking_snack_selections(booking_id,day,snack_item_id,persons) values(?,?,?,?)')
            .run(bookingId, item.day, item.id, item.persons);
        } else {
          await db.prepare('insert into booking_meal_selections(booking_id,day,meal_type,meal_item_id,persons) values(?,?,?,?,?)')
            .run(bookingId, item.day, item.type, item.id, item.persons);
        }
      }
      for (const number of seatNumbers) {
        await db.prepare('insert into booking_seats(booking_id,seat_number) values(?,?)').run(bookingId, number);
      }
      await db.prepare('update payments set remaining=greatest(0, ? - advance) where booking_id=?')
        .run(p.final_total, bookingId);
    })();
  } catch (error) {
    if (error.status) throw error;
    console.error('Could not update booking:', error);
    throw Object.assign(new Error('Could not update this booking. Please check your details and try again.'), { status: 500 });
  }
  const updated = (await withMeals(await db.prepare(BOOKINGS + ' where b.id=? and b.user_id=?')
    .all(bookingId, q.user.id)))[0];
  res.json({ ok: true, booking: updated });
});

r.get('/preferences', auth, async (q, res) => res.json(await food.preferences(q.user.id)));
r.put('/preferences', auth, async (q, res) => res.json(await food.savePreferences(q.user.id, q.body)));

r.put('/:id/food', auth, async (q, res) => {
  const bookingId = Number(q.params.id);
  if (!Number.isInteger(bookingId) || bookingId < 1) throw bad('Booking not found');
  if (!Array.isArray(q.body?.food_orders)) throw bad('Food orders must be a list');
  const requestedDay = Number(q.body.day);
  await db.transaction(async () => {
    const booking = await db.prepare('select * from bookings where id = ? and user_id = ? for update')
      .get(bookingId, q.user.id);
    if (!booking || booking.status !== 'confirmed') throw bad('Meal ordering requires a confirmed booking');
    const activeDay = getTripDay(booking.travel_date, booking.nights, today());
    if (activeDay === null) throw bad('Meals can only be updated while your confirmed tour is in progress');
    if (requestedDay !== activeDay) throw bad(`You can only order meals for Day ${activeDay} today`);
    if (q.body.food_orders.some(order => Number(order?.day) !== activeDay)) {
      throw bad(`Food orders must be for Day ${activeDay}`);
    }

    const orders = await food.validateOrders(
      booking.package_id, booking.transport_persons, booking.nights, q.body.food_orders,
    );
    const oldDayCost = await db.prepare(`select coalesce(sum(m.price * o.quantity), 0) as total
      from booking_food_orders o join restaurant_menu_items m on m.id = o.menu_item_id
      where o.booking_id = ? and o.day = ?`).get(booking.id, activeDay);
    const mealCost = Number(booking.meal_cost) - Number(oldDayCost.total)
      + orders.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = Number(booking.transport_cost) + Number(booking.hotel_cost) + mealCost;
    const discount = rules.discount(total);
    const finalTotal = total - discount;

    await db.prepare('delete from booking_food_orders where booking_id = ? and day = ?')
      .run(booking.id, activeDay);
    const save = db.prepare(`insert into booking_food_orders(
      booking_id,day,meal_type,person_number,restaurant_id,menu_item_id,quantity) values(?,?,?,?,?,?,?)`);
    for (const item of orders) await save.run(booking.id, item.day, item.meal_type, item.person_number,
      item.restaurant_id, item.menu_item_id, item.quantity);
    const mealDays = await db.prepare(`select day from booking_meal_days where booking_id = ?
      union select day from booking_meal_selections where booking_id = ?
      union select day from booking_snack_selections where booking_id = ?
      union select day from booking_food_orders where booking_id = ?`)
      .all(booking.id, booking.id, booking.id, booking.id);
    await db.prepare(`update bookings set meal_cost=?,meal_days=?,total=?,discount=?,final_total=? where id=?`)
      .run(mealCost, mealDays.length, total, discount, finalTotal, booking.id);
    await db.prepare(`update payments set remaining=greatest(0, ? - advance) where booking_id=?`)
      .run(finalTotal, booking.id);
  })();
  const updated = (await withMeals(await db.prepare(BOOKINGS + ' where b.id = ? and b.user_id = ?')
    .all(bookingId, q.user.id)))[0];
  res.json({ ok: true, booking: updated });
});

// Refund policy: 7+ days before travel 80% of the advance, 2-6 days 50%, less than 2 days nothing.
function refundFor(b) {
  if (b.status !== 'confirmed') return 0;
  const days = Math.ceil((new Date(b.travel_date) - new Date(new Date().toDateString())) / 864e5);
  if (days < 0) throw bad('This trip has already started, so it cannot be cancelled');
  const adjustmentDue = Math.max(0, b.advance - b.final_total);
  const retainedAdvance = b.advance - adjustmentDue;
  const policyRefund = retainedAdvance * (days >= 7 ? 0.8 : days >= 2 ? 0.5 : 0);
  return Math.round((adjustmentDue + policyRefund) * 100) / 100;
}

r.get('/mine', auth, async (q, res) =>
  res.json((await withMeals(await db.prepare(BOOKINGS + ' where b.user_id = ? order by b.id desc').all(q.user.id))).map(b => {
    let refund_preview = 0; try { refund_preview = refundFor(b); } catch {}
    return { ...b, customer_code: b.status === 'confirmed' ? b.customer_code : null, refund_preview };
  })));

r.get('/:id', auth, async (q, res) => {
  const bookingId = Number(q.params.id);
  if (!Number.isInteger(bookingId) || bookingId < 1) throw bad('Booking not found');
  const [booking] = await withMeals(await db.prepare(BOOKINGS + ' where b.id = ? and b.user_id = ?')
    .all(bookingId, q.user.id));
  if (!booking || booking.status === 'cancelled') throw bad('Booking not found or cannot be edited');
  res.json({ ...booking, customer_code: booking.status === 'confirmed' ? booking.customer_code : null });
});

r.delete('/:id', auth, async (q, res) => {
  const b = await db.prepare(BOOKINGS + ' where b.id = ? and b.user_id = ?').get(q.params.id, q.user.id);
  if (!b || b.status === 'cancelled') throw bad('Booking not found or already cancelled');
  const refund = refundFor(b);
  await db.prepare("update bookings set status='cancelled', refund_amount=? where id=?").run(refund, b.id);
  if (b.email) send(b.email, `Booking ${b.customer_code} was cancelled`,
    `Hello ${b.username},\n\nYour booking ${b.customer_code} (${b.package || b.division}, travel date ${b.travel_date}) was cancelled.\n` +
    (b.advance ? (refund ? `A refund of ${refund} Tk will be returned to you.` : 'The cancellation was too late for a refund.') : 'No payment had been taken, so nothing is due.') +
    '\n\nTravel Bangladesh').catch(e => console.error('Mail error:', e.message));
  res.json({ refund });
});
module.exports = r;
