const test = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../src/rules');
const { createSeats } = require('../src/seats');
const departures = require('../src/departures');
const pw = require('../src/password');

const base = {
  distanceKm: 100,
  costPerPerson: 80,
  transportType: 'non-ac',
  persons: 1,
  roomPricePerNight: 0,
  roomCapacity: 1,
  nights: 1,
  meal: 0,
};

const price = input => rules.price(input);

test('price applies the 30% discount at 5,000 and not below it', () => {
  const belowThreshold = price({ ...base, distanceKm: 4999.99 });
  const atThreshold = price({ ...base, distanceKm: 5000 });
  assert.equal(belowThreshold.discount, 0);
  assert.equal(atThreshold.discount, 1500);
  assert.equal(atThreshold.final_total, 3500);
});

test('price rounds the AC surcharge up per seat', () => {
  const quote = price({ ...base, distanceKm: 101, transportType: 'ac', persons: 2 });
  assert.equal(quote.fareBasePerPerson, 101);
  assert.equal(quote.acSurchargePerSeat, 51);
  assert.equal(quote.transport, 304);
});

test('price rejects a booking that exceeds available seats', () => {
  assert.throws(
    () => price({ ...base, persons: 3, seatsLeft: 2 }),
    error => error.status === 400 && /seats/i.test(error.message),
  );
});

test('price charges one hotel room per room capacity, not per person', () => {
  const quote = price({ ...base, persons: 3, roomCapacity: 2, roomPricePerNight: 500, nights: 2 });
  // Three travellers need two rooms, so 2 rooms x 500 per night x 2 nights.
  assert.equal(quote.hotel, 2000);
});

test('seats.left scopes occupied capacity to the requested travel date', async () => {
  const calls = [];
  const occupiedByDate = new Map([['2099-06-01', 4], ['2099-06-02', 1]]);
  const fakeDb = {
    prepare(sql) {
      return {
        get: async (...params) => {
          calls.push({ sql, params });
          return { n: occupiedByDate.get(params[1]) || 0 };
        },
      };
    },
  };
  const seats = createSeats(fakeDb);
  const vehicle = { id: 8, capacity: 10 };

  assert.equal(await seats.left(vehicle, '2099-06-01'), 6);
  assert.equal(await seats.left(vehicle, '2099-06-02'), 9);
  assert.match(calls[0].sql, /travel_date = \?/);
  assert.equal(calls[0].params[1], '2099-06-01');
  assert.equal(calls[1].params[1], '2099-06-02');
});

test('seats.booked lists exact seat numbers and fills legacy bookings', async () => {
  const fakeDb = {
    prepare(sql) {
      return {
        all: async () => ([
          { id: 1, transport_persons: 1, seat_number: 3 },
          { id: 2, transport_persons: 1, seat_number: 5 },
          { id: 3, transport_persons: 2, seat_number: null },
        ]),
      };
    },
  };
  const seats = createSeats(fakeDb);
  const taken = await seats.booked({ id: 8, capacity: 10 }, '2099-06-01', '08:00');
  // Seats 3 and 5 are explicit; the legacy booking takes the lowest free seats.
  assert.deepEqual(taken, [1, 2, 3, 5]);
});

test('departures only accepts the published schedule', () => {
  assert.equal(departures.isAvailable('08:00'), true);
  assert.equal(departures.isAvailable('23:30'), true);
  assert.equal(departures.isAvailable('07:00'), false);
  assert.equal(departures.isAvailable(''), false);
  assert.equal(departures.isAvailable(null), false);
});

test('password policy rejects weak, common, and username-based passwords', () => {
  assert.ok(pw.problem('short'));
  assert.ok(pw.problem('alllowercase'));
  assert.ok(pw.problem('12345678'), 'common passwords are rejected');
  assert.ok(pw.problem('traveller99', 'traveller'), 'passwords containing the username are rejected');
  assert.equal(pw.problem('Str0ng!Pass99'), null);
});
