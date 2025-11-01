import Navbar from "../Navbar.jsx";
import Footer from "../Footer.jsx";
import { Box, TextField, Button, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login({setUser}){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/user/login`, { email, password });
      console.log(res.data);
      const { token, user } = res.data;

      // Store data in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);
      alert(`Welcome back, ${user.name}!`);
      navigate("/"); // redirect to home after login
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      alert("Invalid email or password");
    }
  };
    return <>
    <Navbar></Navbar>
    <Box
      sx={{
        height: "90vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        
      }}
    >
      <Typography variant="h4" gutterBottom>
        Login to NagarYatra
      </Typography>
      <TextField label="Email" variant="outlined" sx={{ mb: 2, width: "300px" }}value={email}
          onChange={(e) => setEmail(e.target.value)} />
      <TextField label="Password" variant="outlined" type="password" sx={{ mb: 3, width: "300px" }} value={password}
          onChange={(e) => setPassword(e.target.value)}/>
      <Button variant="contained" size="large" onClick={handleLogin}>
        Login
      </Button>
    </Box>
    <Footer></Footer>
    </>
}

export default Login;