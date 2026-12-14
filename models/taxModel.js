const mongoose = require("mongoose")

const taxSchema = new mongoose.Schema({
    taxName:{
        type: String,
        required: true
    },
    taxRate:{
        type: Number,
        required: true
    }
})

const taxes = mongoose.model("taxes",taxSchema)
module.exports = taxes