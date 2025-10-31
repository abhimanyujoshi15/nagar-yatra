const way = require("../models/way.js");

module.exports.index = async (req,res)=>{
    const Ways = await way.find({});
    res.status(200).json(routes);
};

module.exports.showWay = async (req,res)=>{
    const way = await way.findById(req.params.id);
    if(!way){
        res.status(404);
        throw new Error("Way not found");
    }
    res.status(200).json(way);
};

module.exports.postWay = async (req,res)=>{
    const {routeName, stops, buses} = req.body;
    const newWay = await way.create({
        routeName: routeName,
        stops:stops,
        buses: buses,
    });
    if(!routeName || !stops){
        res.status(400);
        throw new Error("Please provide way name and stops");
    }
    res.status(200).json(newWay);
};

module.exports.updateWay = async (req,res)=>{
    const {wayName, buses, stops} = req.body;
    const updatedWay = way.findByIdAndUpdate(req.params.id,{
        wayName: wayName,
        buses: buses,
        stops: stops
    },
    {new: true}
);
    if(!updatedWay){
        res.status(404);
        throw new Error("Way not found");
    }
    res.status(200).json(updatedWay);
};

module.exports.deleteWay = async (req,res)=>{
     const way = await way.findById(req.params.id);
  if (!way) {
    res.status(404);
    throw new Error("Way not found");
  }

  await way.deleteOne();
  res.status(200).json({ message: "Way deleted successfully" });
}