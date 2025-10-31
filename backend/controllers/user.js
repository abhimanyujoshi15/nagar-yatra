const user = require("../models/user.js");

module.exports.index = async (req,res)=>{
    const allUsers = await user.find({});
    res.status(200).json(allUsers);
};

module.exports.showUser = async (req,res)=>{
    const user = await user.findById(req.params.id);
    if(!user){
        throw new Error("User not found");
    }
    res.status(200).json(user);
};

module.exports.postUser = async (req,res)=>{
    const {name,email,password,role} = req.body;
    const newUser = await user.create({
        name:name,
        email:email,
        password:password,
        role:role
    });
    if(!name || !email || !password){
        throw new Error("Enter complete details");
    }
    res.status(200).json(newUser);
};

module.exports.deleteUser = async (req,res)=>{
    const user = await user.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await user.deleteOne();
  res.status(200).json({ message: "User deleted successfully" });
};

module.exports.updateUser = async (req,res)=>{
    const {name, email, password, role} = req.body;
    const updatedUser = user.findByIdAndUpdate(req.params.id,{
        name:name,
        password:password,
        role:role,
        email:email,
    },
    {new: true},
);
    if(!updatedUser){
        res.status(404);
        throw new Error("User not found");
    }
    res.status(200).json(updatedUser);
}