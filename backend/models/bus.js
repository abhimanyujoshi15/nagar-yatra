const mongoose =  require("mongoose");
const { Schema } = mongoose;

const busSchema = mongoose.Schema({
    busNumber: {type:String,
        required: true
    },
    stops :[
        {
            type:String,
            required:true
        }
    ],
    driver:{
        type: String,
        required:true
    },
    busStop:{
        type: String,
        required: true
    },
    busDStop:{
        type: String,
        required: true
    },
    vehicleNumber:{
        type:String,
        required:true
    },
    currentLocation: {
        lat:{
            type: Number,default:0
        },
        lon:{
            type: Number, default:0
        },
        lastUpdated: {
            type: Date,
            default: Date.now
        },
        locationName: {
        type: String,
        default: ""
    },
    },
    status:{
        type: String,
        default: "active"
    }
});

const Bus = mongoose.model("Bus",busSchema);

module.exports = Bus;