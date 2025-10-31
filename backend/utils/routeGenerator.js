const axios = require('axios');

// Generate route with actual road coordinates using Google Directions API
// async function generateRouteFromStops(stops) {
//   const waypoints = [];
//   const allCoordinates = [];

//   try {
//     // Build waypoints for Google Directions API
//     for (let i = 0; i < stops.length - 1; i++) {
//       const origin = `${stops[i].lat},${stops[i].lon}`;
//       const destination = `${stops[i + 1].lat},${stops[i + 1].lon}`;

//       const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&key=${GOOGLE_API_KEY}`;
      
//       const response = await axios.get(url);
      
//       if (response.data.routes && response.data.routes.length > 0) {
//         const route = response.data.routes[0];
        
//         // Decode polyline to get actual road coordinates
//         route.legs.forEach(leg => {
//           leg.steps.forEach(step => {
//             const decoded = decodePolyline(step.polyline.points);
//             allCoordinates.push(...decoded);
//           });
//         });
//       }
//     }

//     return allCoordinates;
//   } catch (error) {
//     console.error('Error generating route:', error.message);
//     // Fallback to linear interpolation if API fails
//     return interpolateRoute(stops, 20);
//   }
// }


// Fallback: Simple linear interpolation
function interpolateRoute(stops, pointsPerSegment = 20) {
  const interpolatedRoute = [];
  
  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    
    interpolatedRoute.push(start);
    
    for (let j = 1; j < pointsPerSegment; j++) {
      const ratio = j / pointsPerSegment;
      const lat = start.lat + (end.lat - start.lat) * ratio;
      const lon = start.lon + (end.lon - start.lon) * ratio;
      interpolatedRoute.push({ lat, lon });
    }
  }
  
  interpolatedRoute.push(stops[stops.length - 1]);
  return interpolatedRoute;
}

module.exports = { interpolateRoute };