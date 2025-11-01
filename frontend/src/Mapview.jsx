import { useEffect, useState, useRef, useCallback } from "react";
import { GoogleMap, Marker, InfoWindow, useJsApiLoader } from '@react-google-maps/api';
import io from "socket.io-client";

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 26.9124,
  lng: 75.7873
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
};

const getBusIcon = (busNumber) => ({
  url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg width="50" height="60" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
          <feOffset dx="0" dy="2" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.3"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#shadow)">
        <rect x="3" y="3" width="44" height="44" rx="8" fill="url(#grad)" stroke="white" stroke-width="3"/>
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#4CAF50;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#45a049;stop-opacity:1" />
          </linearGradient>
        </defs>
        <text x="25" y="32" text-anchor="middle" fill="white" font-size="13" font-weight="bold" font-family="Arial">${busNumber}</text>
        <path d="M 17 47 L 25 56 L 33 47 Z" fill="#45a049"/>
      </g>
    </svg>
  `)}`,
  scaledSize: new window.google.maps.Size(50, 60),
  anchor: new window.google.maps.Point(25, 60)
});

export default function MapView({ trackBusNumber }) {
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [busLocations, setBusLocations] = useState({});
  const socketRef = useRef(null);
  const mapRef = useRef(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_API_KEY,
    libraries: ['places']
  });

  const fetchLocationName = useCallback(async (lat, lon) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${import.meta.env.VITE_GOOGLE_API_KEY}`
      );
      const data = await response.json();
      if (data.results && data.results[0]) {
        const locationKey = `${lat.toFixed(4)}-${lon.toFixed(4)}`;
        const address = data.results[0].formatted_address;
        setBusLocations(prev => ({
          ...prev,
          [locationKey]: address
        }));
        return address;
      }
    } catch (error) {
      console.error("Error fetching location name:", error);
      return "Location unavailable";
    }
  }, []);

  useEffect(() => {
    socketRef.current = io(`${import.meta.env.VITE_API_URL}`, { 
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketRef.current.on('connect', () => {
      console.log(' Socket connected:', socketRef.current.id);
      setConnectionStatus('connected');
    });

    socketRef.current.on('disconnect', () => {
      console.log(' Socket disconnected');
      setConnectionStatus('disconnected');
    });

    socketRef.current.on('connect_error', (error) => {
      console.error(' Connection error:', error);
      setConnectionStatus('error');
    });

    const fetchBuses = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/bus`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data = await response.json();
    // Remove this check since the API returns array directly
    // if (!data.buses) throw new Error('Invalid response format');
    
    console.log(' Initial buses fetched:', data);
    setBuses(data); // Set the array directly
    
    // Fetch location names for all buses
    data.forEach(bus => {
      if (bus.currentLocation?.lat && bus.currentLocation?.lon) {
        fetchLocationName(bus.currentLocation.lat, bus.currentLocation.lon);
      }
    });
  } catch (err) {
    console.error(" Error fetching buses:", err);
  }
};

    fetchBuses();

    socketRef.current.on('busLocationUpdated', async (data) => {
      const locationName = await fetchLocationName(
        data.currentLocation.lat, 
        data.currentLocation.lon
      );

      setBuses(prev => {
        const updated = [...prev];
        const index = updated.findIndex(b => b.busNumber === data.busNumber);
        if (index !== -1) {
          updated[index] = { 
            ...updated[index], 
            currentLocation: {
              ...data.currentLocation,
              locationName
            }
          };
        }
        return updated;
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.off("busLocationUpdated");
        socketRef.current.off("connect");
        socketRef.current.off("disconnect");
        socketRef.current.off("connect_error");
        socketRef.current.disconnect();
      }
    };
  }, [fetchLocationName]);

  useEffect(() => {
    if (trackBusNumber && mapRef.current && isLoaded) {
      const bus = buses.find(b => b.busNumber === trackBusNumber);
      if (bus?.currentLocation?.lat && bus?.currentLocation?.lon) {
        console.log(' Tracking bus:', trackBusNumber);
        
        mapRef.current.panTo({
          lat: bus.currentLocation.lat,
          lng: bus.currentLocation.lon
        });
        mapRef.current.setZoom(15);
        
        setSelectedBus(bus);
      }
    }
  }, [trackBusNumber, buses, isLoaded]);

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  const getLocationName = (lat, lon) => {
    const locationKey = `${lat.toFixed(4)}-${lon.toFixed(4)}`;
    return busLocations[locationKey] || 'Fetching location...';
  };

  if (loadError) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        Error loading Google Maps: {loadError.message}
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div style={{ 
        height: "40rem", 
        width: "100%", 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#f0f0f0'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>
            Loading Map...
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>🗺️</div>
        </div>
      </div>
    );
  }

  return (
    <div id="bus-map-view" style={{
      height: "40rem",
      width: "80rem",
      maxWidth: "75rem",
      margin: "0 auto",
      position: "relative",
      borderRadius: "8px",
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    }}>
      {/* Status Indicator */}
      <div style={{
        position: "absolute",
        top: "10px",
        right: "10px",
        zIndex: 1000,
        background: "white",
        padding: "8px 12px",
        borderRadius: "4px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
        fontSize: "12px",
        fontWeight: "bold"
      }}>
        Status: 
        <span style={{ 
          color: connectionStatus === 'connected' ? 'green' : 
                 connectionStatus === 'connecting' ? 'orange' : 'red',
          marginLeft: '5px'
        }}>
          {connectionStatus}
        </span>
      </div>

      {/* Bus Counter */}
      <div style={{
        position: "absolute",
        top: "10px",
        left: "10px",
        zIndex: 1000,
        background: "white",
        padding: "8px 12px",
        borderRadius: "4px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
        fontSize: "12px",
        fontWeight: "bold"
      }}>
        <div>Active Buses: {buses.filter(b => b.status === "active").length}</div>
      </div>

      {/* Google Map */}
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={13}
        options={mapOptions}
        onLoad={onMapLoad}
      >
        {/* Bus Markers */}
        {buses
          .filter(bus => {
            const lat = bus.currentLocation?.lat;
            const lon = bus.currentLocation?.lon;
            return (
              bus.status === "active" && 
              lat && lon && 
              !isNaN(lat) && !isNaN(lon) &&
              lat !== 0 && lon !== 0
            );
          })
          .map((bus) => (
            <Marker
              key={bus.busNumber}
              position={{ 
                lat: bus.currentLocation.lat,
                lng: bus.currentLocation.lon // Note: Google Maps uses lng not lon
              }}
              icon={getBusIcon(bus.busNumber)}
              onClick={() => setSelectedBus(bus)}
              animation={window.google.maps.Animation.DROP}
            />
          ))}

        {/* Info Window */}
        {selectedBus && (
          <InfoWindow
            position={{ 
              lat: selectedBus.currentLocation.lat, 
              lng: selectedBus.currentLocation.lon 
            }}
            onCloseClick={() => setSelectedBus(null)}
          >
            <div style={{ minWidth: '220px', padding: '8px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
                🚌 {selectedBus.busNumber}
              </h3>
              <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px solid #ddd' }} />
              {selectedBus.busStop && (
                <p style={{ margin: '4px 0', fontSize: '13px' }}>
                  <strong>From:</strong> {selectedBus.busStop}
                </p>
              )}
              {selectedBus.busDStop && (
                <p style={{ margin: '4px 0', fontSize: '13px' }}>
                  <strong>To:</strong> {selectedBus.busDStop}
                </p>
              )}
              <p style={{ margin: '8px 0 4px 0', fontSize: '13px' }}>
                <strong>Current Location:</strong>
              </p>
              <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#2196F3', lineHeight: '1.4' }}>
                📍 {selectedBus.currentLocation.locationName || 
                   getLocationName(selectedBus.currentLocation.lat, selectedBus.currentLocation.lon)}
              </p>
              <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#666' }}>
                🕒 Last updated: {selectedBus.currentLocation?.lastUpdated 
                  ? new Date(selectedBus.currentLocation.lastUpdated).toLocaleTimeString() 
                  : "N/A"}
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}