import React, { useState } from "react";
import Navbar from "../Navbar.jsx";
import Footer from "../Footer.jsx";
import {
  Box,
  TextField,
  Button,
  Typography,
  MenuItem,
  Container,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Bus status options
const statusOptions = ["active", "inactive"];

export default function CreateBus() {
  const navigate = useNavigate();
  const [stops, setStops] = useState([""]); 
  // Form state
  const [formData, setFormData] = useState({
    busNumber: "",
    status: "active", // default
    busStop: "",
    driver:""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const busData = {
      busNumber: formData.busNumber,
      status: formData.status,
      busStop:formData.busStop,
      busDStop: formData.busDStop,
      driver: formData.driver,
      vehicleNumber: formData.vehicleNumber,
      stops: stops.filter(s => !!s)
    };
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/bus`, busData);
      console.log(res.data);
      alert("Bus created successfully!");
      navigate("/");
    } catch (err) {
      console.error(err.response.data);
      alert("Error creating bus. Please try again.");
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        height: "200vh"
      }}
    >
      <Box
        sx={{
          p: 4,
          bgcolor: "white",
          borderRadius: 3,
          boxShadow: 3,
          textAlign: "center",
        }}
      >
        <Typography variant="h4" gutterBottom>
          Create Bus
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            label="Bus Number"
            name="busNumber"
            fullWidth
            margin="normal"
            required
            value={formData.busNumber}
            onChange={handleChange}
          />
          <TextField
            select
            label="Status"
            name="status"
            fullWidth
            margin="normal"
            value={formData.status}
            onChange={handleChange}
          >
            {statusOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Source Stop"
            name="busStop"
            fullWidth
            margin="normal"
            required
            value={formData.busStop}
            onChange={handleChange}
          />
          <TextField
            label="Destination Stop"
            name="busDStop"
            fullWidth
            margin="normal"
            required
            value={formData.busDStop}
            onChange={handleChange}
          />
          <TextField
            label="Driver Name"
            name="driver"
            fullWidth
            margin="normal"
            required
            value={formData.driver}
            onChange={handleChange}
          />
          <TextField
            label="Vehicle Number"
            name="vehicleNumber"
            fullWidth
            margin="normal"
            required
            value={formData.vehicleNumber}
            onChange={handleChange}
          />
        <Box sx={{ mb: 2 }}>
            <Typography fontWeight="bold" gutterBottom>
              Enter Bus Stops(Source to Destination)
            </Typography>
            {stops.map((stop, idx) => (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TextField
                  label={
                    idx === 0
                      ? "Source"
                      : idx === stops.length - 1
                      ? "Destination"
                      : `Stop ${idx + 1}`
                  }
                  value={stop}
                  onChange={e => {
                    const newStops = [...stops];
                    newStops[idx] = e.target.value;
                    setStops(newStops);
                  }}
                  required
                  sx={{ flexGrow: 1, mr: 1 }}
                />
                {stops.length > 1 && (
                  <Button color="error" onClick={() => setStops(stops.filter((_, i) => i !== idx))}>
                    Remove
                  </Button>
                )}
              </Box>
  ))}
  <Button variant="outlined" onClick={() => setStops([...stops, ""])}>
    Add Stop
  </Button>
</Box>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            Create Bus
          </Button>
        </form>
      </Box>
    </Container>
  );
}
