const toRadians = (degree) => {
  return degree * (Math.PI / 180);
};

const haversineDistance = (coord1, coord2) => {
  const R = 6371; // Earth radius in km

  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);

  const lat1 = toRadians(coord1.lat);
  const lat2 = toRadians(coord2.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const nearestNeighborRoute = (places, startPlaceId = null) => {
  if (!places || places.length <= 1) {
    return places;
  }

  const remainingPlaces = [...places];
  let orderedPlaces = [];

  let currentPlace;

  if (startPlaceId) {
    const startIndex = remainingPlaces.findIndex(
      (place) => place._id.toString() === startPlaceId.toString()
    );

    if (startIndex !== -1) {
      currentPlace = remainingPlaces.splice(startIndex, 1)[0];
    }
  }

  if (!currentPlace) {
    currentPlace = remainingPlaces.shift();
  }

  orderedPlaces.push(currentPlace);

  while (remainingPlaces.length > 0) {
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    for (let i = 0; i < remainingPlaces.length; i++) {
      const distance = haversineDistance(
        currentPlace.coordinates,
        remainingPlaces[i].coordinates
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = i;
      }
    }

    currentPlace = remainingPlaces.splice(nearestIndex, 1)[0];
    orderedPlaces.push(currentPlace);
  }

  return orderedPlaces;
};

module.exports = {
  haversineDistance,
  nearestNeighborRoute,
};