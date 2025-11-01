import Navbar from "../Navbar.jsx";
import Footer from "../Footer.jsx";
import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Tooltip,
  Avatar
} from "@mui/material";
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import { IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { Switch, FormControlLabel } from "@mui/material";

export default function ShowBus({user}) {
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/bus`)
      .then(res => setBuses(res.data))
      .catch(() => alert("Failed to fetch buses."));
  }, []);

  const getStatusChip = (status) => (
    <Chip
      label={status === "active" ? "Active" : "Inactive"}
      color={status === "active" ? "success" : "default"}
      size="small"
      sx={{ fontWeight: "bold" }}
    />
  );

  return (
    <Container maxWidth="md" sx={{ mt: 5 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        <DirectionsBusIcon sx={{ mr: 1, fontSize: 32, color: "#1976d2" }} />
        Bus Registry
      </Typography>

      <TableContainer component={Paper} elevation={4} sx={{ borderRadius: 3 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ bgcolor: "#f5f5f5" }}>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Name</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Driver</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Vehicle Number</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Source</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Destination</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Source Latitude</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Source Longitude</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>Delete</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {buses.map((bus, idx) => (
              <TableRow
                key={bus.busNumber}
                sx={{
                  bgcolor: idx % 2 === 0 ? "#fff" : "#e3f2fd",
                  transition: "background 0.3s",
                }}
                hover
              >
                <TableCell align="center">
                  <Tooltip title="Bus Number" arrow>
                    <Box display="flex" alignItems="center" justifyContent="center">
                      
                      <Typography fontWeight="bold">
                        {bus.busNumber}
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>

                 <TableCell align="center">
                  <FormControlLabel
                    control={
                        <Switch
                        checked={bus.status === "active"}
                        color="success"
                        onChange={async (e) => {
                              const newStatus = e.target.checked ? "active" : "inactive";
                              try {
                                await axios.patch(`http://localhost:8080/bus/${bus.busNumber}/status`, { status: newStatus });
                                setBuses(prev =>
                                  prev.map(b =>
                                    b.busNumber === bus.busNumber ? { ...b, status: newStatus } : b
                                  )
                                );
                              } catch {
                                alert("Failed to update status");
                              }
                            }}
                          />
                        }
                        label={bus.status === "active" ? "Active" : "Inactive"}
                      />
                    </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.driver ?? "N/A"}
                </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.vehicleNumber ?? "N/A"}
                </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.busStop ?? "N/A"}
                </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.busDStop ?? "N/A"}
                </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.currentLocation?.lat ?? "N/A"}
                </TableCell>
                <TableCell align="center" sx={{ fontFamily: "monospace" }}>
                  {bus.currentLocation?.lon ?? "N/A"}
                </TableCell>
                <TableCell align="center">
                <Tooltip title="Delete Bus">
                <IconButton
                    color="error"
                    onClick={async () => {
                    // Confirm delete action
                    if (window.confirm(`Delete bus ${bus.busNumber}?`)) {
                        try {
                            await axios.delete(`http://localhost:8080/bus/${bus.busNumber}`); // Or use _id if that's your key
                            // Remove deleted bus from local state
                            setBuses(prev => prev.filter(b => b.busNumber !== bus.busNumber));
                            alert("Bus deleted!");
                         } catch (err) {
                            alert("Failed to delete bus.");
                         }
        }
      }}
      sx={{ bgcolor: "#ffebee", '&:hover': { bgcolor: "#ffcdd2" } }}
    >
      <DeleteIcon />
    </IconButton>
  </Tooltip>
</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}
