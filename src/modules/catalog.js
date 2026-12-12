const r = require('express').Router(), db = require('../db');
r.get('/', async (q, res) => {
  const all = s => db.prepare(s).all();
  const [stops, divisions, districts, routeDistances, packages, transports, rooms, meals, snacks] = await Promise.all([
    all('select package_id, stop_name from package_stops order by package_id, stop_order'),
    all('select id, name from divisions order by name'),
    all('select id, division_id, name from districts order by name'),
    all('select id, start_district_id, package_id, distance_km from route_distances order by start_district_id, package_id'),
    all(`select p.id, p.division_id, d.name region, p.name, p.best_for,
      p.price_per_person, p.duration_days, p.image_url
      from packages p join divisions d on d.id = p.division_id order by p.name`),
    all('select id, name, type, route, capacity, cost_per_person from transports'),
    all('select * from hotel_rooms'),
    all('select * from meal_items order by meal_type, id'),
    all('select * from snack_items order by id'),
  ]);
  res.json({
    divisions,
    districts,
    routeDistances,
    packages: packages.map(p => ({
      ...p,
      title: p.name,
      target_audience: p.best_for || '',
      locations: stops.filter(s => s.package_id === p.id).map(s => s.stop_name),
      stops: stops.filter(s => s.package_id === p.id).map(s => s.stop_name),
    })),
    transports,
    rooms,
    meals,
    snacks,
  });
});

r.get('/health', async (q, res) => {
  await db.prepare('select 1').get();
  res.json({ status: 'ok' });
});

r.get('/policies', (q, res) => res.json({
  discount: { minimum_total: 5000, rate: 0.3 },
  payment: { advance_rate: 0.5, demo_only: true },
  cancellation: [
    { days_before_travel: 7, refund_rate_of_advance: 0.8 },
    { days_before_travel: 2, refund_rate_of_advance: 0.5 },
    { days_before_travel: 0, refund_rate_of_advance: 0 },
  ],
}));

r.get('/packages', async (q, res) => {
  const result = await db.prepare(`select p.id, p.division_id, d.name region, p.name, p.best_for,
    p.price_per_person, p.duration_days, p.image_url
    from packages p join divisions d on d.id = p.division_id order by p.name`).all();
  const stops = await db.prepare('select package_id, stop_name from package_stops order by package_id, stop_order').all();
  res.json(result.map(p => ({
    ...p,
    title: p.name,
    target_audience: p.best_for || '',
    locations: stops.filter(stop => stop.package_id === p.id).map(stop => stop.stop_name),
  })));
});

r.get('/packages/:id', async (q, res) => {
  const id = Number(q.params.id);
  if (!Number.isInteger(id) || id < 1) throw Object.assign(new Error('Package not found'), { status: 404 });
  const pkg = await db.prepare(`select p.id, p.division_id, d.name region, p.name, p.best_for,
    p.price_per_person, p.duration_days, p.image_url
    from packages p join divisions d on d.id = p.division_id where p.id = ?`).get(id);
  if (!pkg) throw Object.assign(new Error('Package not found'), { status: 404 });
  const stops = await db.prepare('select stop_name from package_stops where package_id = ? order by stop_order').all(id);
  res.json({
    ...pkg,
    title: pkg.name,
    target_audience: pkg.best_for || '',
    locations: stops.map(stop => stop.stop_name),
  });
});

r.get('/restaurants', async (q, res) => {
  const packageId = Number(q.query.package_id);
  if (!Number.isInteger(packageId) || packageId < 1
    || !await db.prepare('select 1 from packages where id = ?').get(packageId)) {
    throw Object.assign(new Error('Choose a valid tour package'), { status: 400 });
  }
  const [stops, restaurants, menu] = await Promise.all([
    db.prepare('select id, stop_order, stop_name from package_stops where package_id = ? order by stop_order')
      .all(packageId),
    db.prepare(`select r.id, r.package_stop_id, r.name, r.description
    from restaurants r join package_stops s on s.id = r.package_stop_id
    where s.package_id = ? order by s.stop_order, r.id`).all(packageId),
    db.prepare(`select id, restaurant_id, meal_type, name, price, image_url
    from restaurant_menu_items where restaurant_id in (
      select r.id from restaurants r join package_stops s on s.id = r.package_stop_id where s.package_id = ?)
    order by restaurant_id, meal_type, id`).all(packageId),
  ]);
  res.json({
    stops: stops.map(stop => ({
      ...stop,
      restaurants: restaurants.filter(restaurant => restaurant.package_stop_id === stop.id)
        .map(restaurant => ({ ...restaurant, menu: menu.filter(item => item.restaurant_id === restaurant.id) })),
    })),
  });
});
module.exports = r;
