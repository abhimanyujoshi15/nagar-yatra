const express = require("express");
const app = express();
const port = 8080;
const http = require("http");
const {Server} = require("socket.io");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bus = require("./routes/busRoutes.js");
const way = require("./routes/wayRoutes.js");
const user = require("./routes/userRoutes.js");
const passport = require("passport");
const initializePassport = require("./config/passport.js");
const simulateRoute = require("./utils/simulate.js");
const { interpolateRoute } = require("./utils/routeGenerator.js");

dotenv.config();

//http server
const server = http.createServer(app);
const io = new Server(server,{
    cors:{origin:process.env.CLIENT_URL || "*",
          methods: ["GET","POST","PATCH","DELETE"],
    }
});

// Make io accessible in controllers
app.set("io", io);

//middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true
}));
app.use(express.json());
app.use(passport.initialize());   // Initialize Passport for auth
initializePassport(passport);    // Configure Passport strategies

//bus model->
app.use("/bus",bus);

//way model->
app.use("/way",way);

//user model->
app.use("/user",user);

// Health check endpoint for Render
app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK", message: "Server is running" });
});


//mongoose connect
main()
.then(()=>{
    console.log("connected to db");
})
.catch((err)=>{
    console.log(err);
})

async function main(){
    await mongoose.connect(process.env.MONGO_ATLAS_URL);
}

//socket.io connection
io.on("connection",(socket)=>{
    console.log("client connected", socket.id);

    // Handle location updates from buses
    socket.on("updateLocation", (data) => {
        // data should contain busId and location {latitude, longitude}
        const { busNumber, currentLocation } = data;
    // Broadcast the location update to all connected clients except sender
        socket.broadcast.emit("busLocationUpdated", {
            busNumber: busNumber,
            currentLocation: {
                lat: currentLocation.lat,
                lon: currentLocation.lon,
                lastUpdated: new Date()
            },
        });
    });
    // Handle joining specific bus tracking rooms
    socket.on("trackBus", (busNumber) => {
        socket.join(`bus-${busNumber}`);
        console.log(`Client ${socket.id} started tracking bus ${busNumber}`);
    });

    socket.on("disconnect",()=>{
        console.log("client disconnected",socket.id);
    });
});

const bus11Stops = [
    { lat: 26.915922, lon: 75.817163 },
    { lat: 26.900743, lon: 75.812733 },
    { lat: 26.895286, lon: 75.807350 },
    { lat: 26.880365, lon: 75.799408 },
    { lat: 26.871783, lon: 75.797657 },
    { lat: 26.850079, lon: 75.794095 },
    { lat: 26.818793, lon: 75.797335 },
    { lat: 26.803884, lon: 75.809016 },
    { lat: 26.796677, lon: 75.813997 },
    { lat: 26.785319, lon: 75.822547 },
    { lat: 26.771020, lon: 75.855143 },
    { lat: 26.775807, lon: 75.877256 },
    { lat: 26.779332, lon: 75.912299 }
];

const bus3AStops = [
    { lat: 26.924737, lon: 75.818557 },
    { lat: 26.915922, lon: 75.817163 },
    { lat: 26.907131, lon: 75.815297 },
    { lat: 26.894846, lon: 75.808907 },
    { lat: 26.880198, lon: 75.799451 },
    { lat: 26.871832, lon: 75.797644 },
    { lat: 26.857711, lon: 75.795121 },
    { lat: 26.850127, lon: 75.794095 },
    { lat: 26.838384, lon: 75.793968 },
    { lat: 26.818534, lon: 75.797445 },
    { lat: 26.818715, lon: 75.783334 },
];

// Generate smooth route with interpolated points
const bus11Route = interpolateRoute(bus11Stops, 25);
const bus3ARoute = interpolateRoute(bus3AStops, 25);

console.log(`\n  Route Generation Complete:`);
console.log(`   BUS11: ${bus11Route.length} points (${bus11Stops[0].name} → ${bus11Stops[bus11Stops.length-1].name})`);
console.log(`   BUS3A: ${bus3ARoute.length} points (${bus3AStops[0].name} → ${bus3AStops[bus3AStops.length-1].name})`);
console.log(`\n Starting real-time simulation...\n`);

simulateRoute("BUS11",bus11Stops);
simulateRoute("BUS3A",bus3AStops);

//error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).json({ success: false, message: err.message });
});

server.listen(port,()=>{
    console.log(`server listening at ${port}`);
});