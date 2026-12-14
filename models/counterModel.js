const mongoose = require("mongoose")

const counterSchema = new mongoose.Schema({
    _id:{
        type:String,
        required:true
    },
    seq:{
        type:Number,
        default:999
    }
})

module.exports = mongoose.model("counter",counterSchema)