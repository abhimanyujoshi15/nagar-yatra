const axios = require("axios");

const simulateRoute = (busNumber, routeCoords, stopNames = []) => {
  let index = 0;
  let currentStopIndex = 0;

  const moveNext = () => {
    if (index >= routeCoords.length) {
      console.log(` ${busNumber} completed route - Restarting...`);
      // Loop the route
      index = 0;
      currentStopIndex = 0;
      setTimeout(moveNext, 5000);
      return;
    }

    const { lat, lon } = routeCoords[index];
    
    // Determine current location name
    let locationName = "In Transit";
    
    // Check if we're at a major stop
    if (stopNames && stopNames.length > 0) {
      // Every N points we're at a stop
      const pointsPerStop = Math.floor(routeCoords.length / stopNames.length);
      const stopIndex = Math.floor(index / pointsPerStop);
      
      if (stopIndex < stopNames.length) {
        // Near a stop
        const distanceToStop = index % pointsPerStop;
        if (distanceToStop < 3) {
          locationName = stopNames[stopIndex];
        } else {
          // Between stops
          const nextStopIndex = Math.min(stopIndex + 1, stopNames.length - 1);
          locationName = `Approaching ${stopNames[nextStopIndex]}`;
        }
      }
    }
    
    (async () => {
      try {
        const res = await axios.patch(
          `http://localhost:8080/bus/location/${busNumber}`,
          { 
            lat, 
            lon,
            locationName: locationName
          }
        );
        
        console.log(` ${busNumber}: ${locationName} [${lat.toFixed(4)}, ${lon.toFixed(4)}]`);
      } catch (err) {
        console.error(` Error updating ${busNumber}:`, err.message);
      }
    })();

    index++;
    setTimeout(moveNext, 3000); // Update every 3 seconds
  };

  moveNext();
};

module.exports = simulateRoute;