import './App.css'
import ResponsiveAppBar from "./Navbar.jsx"
import SimpleBottomNavigation from "./Footer.jsx";
import SimpleContainer from "./HeroSection.jsx";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import CreateBus from "./pages/CreateBus.jsx";
import ShowBus from "./pages/ShowBus.jsx";
import { useState, useEffect, useRef } from "react";
import MapView from "./Mapview.jsx";
import ShowUserBuses from "./ShowUserBus.jsx";
import Bus from "./pages/Bus.jsx";
import { Box } from "@mui/material";

function App() {
  // Track specific bus
  const [trackBusNumber, setTrackBusNumber] = useState(null);
  const [user, setUser] = useState(null);
  const mapSectionRef = useRef(null);

  useEffect(() => {
    // Check login state on load
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleTrackBus = (busNumber) => {
    console.log(` Tracking bus: ${busNumber}`);
    setTrackBusNumber(busNumber);
    
    // Scroll to map first
    if (mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ 
        behavior: "smooth", 
        block: "center" 
      });
    }
    
    // Reset after tracking animation completes
    setTimeout(() => {
      setTrackBusNumber(null);
    }, 3000); // Increased to 3 seconds for better UX
  };

  const scrollToMap = () => {
    if (mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Router>
        <ResponsiveAppBar user={user} setUser={setUser} />
        
        <Routes>
          <Route 
            path="/" 
            element={
              <>
                <SimpleContainer user={user} onTrackClick={scrollToMap} />
                
                {user && (
                  <Box 
                    ref={mapSectionRef} 
                    sx={{ 
                      minHeight: "100vh",
                      py: 4,
                      px: { xs: 2, sm: 3, md: 4 }
                    }}
                  >
                    <MapView trackBusNumber={trackBusNumber} />
                    <ShowUserBuses onTrackBus={handleTrackBus} />
                  </Box>
                )}
              </>
            }
          />
          <Route path="/bus/:busNumber" element={<Bus />} />
          <Route path="/showBus" element={<ShowBus user={user} />} />
          <Route path="/createBus" element={<CreateBus />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register />} />
        </Routes>
        
        <SimpleBottomNavigation />
      </Router>
    </>
  );
}

export default App;