const Bus = require("../models/bus.js");
const axios = require("axios");

module.exports.index = async (req,res)=>{
    const allBuses = await Bus.find({});
    console.log("success");
    res.status(200).json(allBuses);
};

module.exports.showBus = async (req,res)=>{
    const bus = await Bus.findOne({ busNumber: req.params.busNumber });
    if(!bus){
        res.status(400);
        throw new Error("Bus not found");
    }
    res.status(200).json(bus);
};

const getCoordinatesFromAddress = async (address) => {
  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${process.env.GOOGLE_API_KEY}`
    );

    if (response.data.results && response.data.results[0]) {
      const { lat, lng } = response.data.results[0].geometry.location;
      return { lat, lon: lng }; // Convert lng to lon to match your schema
    }
    throw new Error('No coordinates found for this address');
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
};

module.exports.postBus = async (req, res) => {
  try {
    const { busNumber, busStop, busDStop, status, driver, vehicleNumber, stops } = req.body;
    
    if (!busNumber || !busStop) {
      return res.status(400).json({ error: "Missing required data" });
    }

    // Get coordinates for busStop
    const coordinates = await getCoordinatesFromAddress(busStop);

    const newBus = new Bus({
      busNumber,
      status,
      driver,
      vehicleNumber,
      busStop,
      busDStop,
      currentLocation: {
        lat: coordinates.lat,
        lon: coordinates.lon,
        lastUpdated: new Date(),
        locationName: busStop
      },
      stops: stops || []
    });

    await newBus.save();
    res.status(201).json({ 
      success: true, 
      bus: newBus,
      message: "Bus created successfully with geocoded location"
    });

  } catch (error) {
    console.error('Error creating bus:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Error creating bus with geocoded location"
    });
  }
};

const getLocationName = async (lat, lon) => {
    try {
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${process.env.GOOGLE_API_KEY}`
        );
        const data = await response.json();
        if (data.results && data.results[0]) {
            return data.results[0].formatted_address;
        }
        return "Location name not available";
    } catch (error) {
        console.error("Error getting location name:", error);
        return "Location name not available now";
    }
};

module.exports.updateLocation = async (req, res) => {
    const { lat, lon } = req.body;
    const busNumber = req.params.busNumber;

    let locationName = "";
    try {
        locationName = await getLocationName(lat, lon);
    } catch (error) {
        locationName = `${lat}, ${lon}`;
    }

    const updatedBus = await Bus.findOneAndUpdate(
        { busNumber: busNumber },
        {
            currentLocation: {
                lat: lat,
                lon: lon,
                lastUpdated: new Date(),
                locationName:locationName
            }
        },
        { new: true }
    );

    if (!updatedBus) {
        return res.status(404).json({ success: false, message: "Bus not found" });
    }

    const io = req.app.get("io");
    io.emit("locationUpdated", {
    busNumber: busNumber,
    currentLocation: {
        lat: lat,
        lon: lon,
        locationName: await getLocationName(lat,lon),
        lastUpdated: new Date()
    }
});

    return res.status(200).json({
        success: true,
        message: "Bus location updated successfully",
        bus: updatedBus
    });
};


module.exports.updateStatus = async(req,res)=>{
  const { status } = req.body;
  // Find by busNumber and update status
  await Bus.findOneAndUpdate({ busNumber: req.params.busNumber }, { status });
  res.json({ success: true });
}

module.exports.deleteBus = async(req,res)=>{
     const bus = await Bus.findOneAndDelete(req.params.busNumber);
  if (!bus) {
    res.status(404);
    throw new Error("Bus not found");
  }

  await bus.deleteOne();
  res.status(200).json({ message: "Bus deleted successfully" });
};
