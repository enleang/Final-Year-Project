export function hotelSearchPath(tripId) {
  return tripId ? `/trips/${tripId}/bookings/hotels` : "/hotels";
}

export function hotelCheckoutPath(tripId) {
  return tripId
    ? `/trips/${tripId}/bookings/hotels/checkout`
    : "/hotels/checkout";
}

/** Primary receipt URL; optional tripId enables legacy deep links. */
export function bookingReceiptPath(bookingId, tripId, search = "") {
  const suffix = search && !search.startsWith("?") ? `?${search}` : search;
  if (tripId) {
    return `/trips/${tripId}/bookings/${bookingId}${suffix}`;
  }
  return `/bookings/${bookingId}${suffix}`;
}
