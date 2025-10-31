const mongoose =  require("mongoose");

const waySchema = mongoose.Schema({
    wayName: {
        type: String,
        required: true
    },
    stops: [
        {
            name: String,
            lat: Number,
            lon: Number
        }
    ],
    buses:[
        {
            type: mongoose.Schema.Types.ObjectId, ref:"Bus"
        }
    ],
});

const Way = mongoose.model("Way",waySchema);
module.exports = Way;