import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  Chip,
  Stack,
  Divider,
  Paper,
} from "@mui/material";
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import axios from "axios";

export default function Bus() {
  const { busNumber } = useParams();
  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/bus/${busNumber}`)
      .then(res => {
        setBus(res.data);
        setLoading(false);
      })
      .catch(err => {
        setBus(null);
        setLoading(false);
      });
  }, [busNumber]);

  if (loading) {
    return <Box sx={{ p: 4 }}>Loading bus details...</Box>;
  }
  if (!bus) {
    return <Box sx={{ p: 4, color: "error.main" }}>Bus not found.</Box>;
  }

  return (
    <Paper sx={{ p: 4, mt: 4, maxWidth: 600, mx: "auto" }} elevation={4}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <DirectionsBusIcon color="primary" fontSize="large" />
        <Typography variant="h5" fontWeight="bold">
          Bus {bus.busNumber}
        </Typography>
        <Chip label={bus.vehicleNumber} color="info" />
      </Stack>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="subtitle1" gutterBottom>
        <strong>Route:</strong>
        &nbsp;
        <Chip label={bus.busStop} color="success" sx={{ fontWeight: "bold" }} />
        <ArrowRightAltIcon color="action" sx={{ verticalAlign: "middle", mx: 1 }} />
        <Chip label={bus.busDStop} color="error" sx={{ fontWeight: "bold" }} />
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
        All Stops
      </Typography>
      <Box>
        <Stack direction="row" flexWrap="wrap" gap={2}>
          {(bus.stops || []).map((stop, idx) => (
            <Chip
              key={idx}
              label={`${idx + 1}. ${stop}`}
              size="medium"
              color={idx === 0 ? "success" : idx === bus.stops.length - 1 ? "error" : "primary"}
              variant={idx === 0 ? "filled" : idx === bus.stops.length - 1 ? "outlined" : "default"}
              sx={{ fontWeight: "bold", fontSize: "1rem" }}
            />
          ))}
        </Stack>
      </Box>
    </Paper>
  );
}
