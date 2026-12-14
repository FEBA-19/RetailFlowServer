const mongoose = require("mongoose")

const groupSchema = new mongoose.Schema({
   groupName:{
    type:String,
    required: true
   },
   groupCode:{
    type:String,
    required:true
   },
   createdBy:{
    type:String,
    required:true
   }
})

const groups = mongoose.model("groups",groupSchema)
module.exports = groups