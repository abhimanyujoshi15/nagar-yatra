import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Chip,
  Stack
} from "@mui/material";
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import axios from "axios";
import { useNavigate } from "react-router-dom";


export default function ShowUserBuses({ onTrackBus }) {
  const [buses, setBuses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch only active buses for passengers
    axios.get(`${import.meta.env.VITE_API_URL}/bus?status=active`)
      .then(res => setBuses(res.data))
      .catch(() => setBuses([]));
  }, []);

  const handleTrackBus = (busNumber) => {
    // Call the parent function to track the bus
    if (onTrackBus) {
      onTrackBus(busNumber);
    }
    
    // Scroll to map smoothly
    const mapElement = document.getElementById('bus-map-view');
    if (mapElement) {
      mapElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 4 }}>
        Available Buses
      </Typography>
      <Grid container spacing={2}>
        {buses.map((bus) => (
          <Grid item xs={12} sm={6} md={4} key={bus.busNumber}>
            <Card variant="outlined" sx={{ minHeight: 200 }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <DirectionsBusIcon color="primary" />
                  <Typography variant="h6">{bus.busNumber}</Typography>
                  <Chip
                    label={bus.vehicleNumber}
                    size="small"
                    color="info"
                    sx={{ ml: 1 }}
                  />
                </Stack>
                <Typography color="textSecondary" sx={{ mt: 1 }}>
                  <b>Source:</b> {bus.busStop}
                </Typography>
                <Typography color="textSecondary">
                  <b>Destination:</b> {bus.busDStop}
                </Typography>
              </CardContent>
              <CardActions>
                &nbsp;&nbsp;
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<LocationOnIcon />}
                  onClick={() => handleTrackBus(bus.busNumber)}
                >
                  Track Now
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() =>navigate(`/bus/${bus.busNumber}`)}
                >
                  Show Stops
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
