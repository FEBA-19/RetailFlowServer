const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    userEmail:{
      type:String,
      required:true
    },
    password:{
        type:String,
        required:true
    }
})

const users = mongoose.model("users",userSchema)
module.exports = users