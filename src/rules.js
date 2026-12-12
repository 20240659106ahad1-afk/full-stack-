function discount(total) {
  return total >= 5000 ? total * 0.3 : 0;
}

function price({ distanceKm, costPerPerson, transportType, persons, roomPricePerNight, roomCapacity, nights, meal, seatsLeft }) {
  if (seatsLeft !== undefined && persons > seatsLeft) {
    throw Object.assign(new Error('Not enough seats are left for this booking'), { status: 400 });
  }
  const fareBasePerPerson = Math.max(distanceKm, costPerPerson);
  const acSurchargePerSeat = transportType === 'ac' ? Math.ceil(fareBasePerPerson * 0.5) : 0;
  const oneWayFarePerPerson = fareBasePerPerson + acSurchargePerSeat;
  const transport = oneWayFarePerPerson * persons;
  const hotel = Math.ceil(persons / roomCapacity) * roomPricePerNight * nights;
  const total = transport + hotel + meal;
  const discountAmount = discount(total);
  return {
    fareBasePerPerson,
    acSurchargePerSeat,
    oneWayFarePerPerson,
    transport,
    hotel,
    total,
    discount: discountAmount,
    final_total: total - discountAmount,
  };
}

module.exports = { price, discount };
