const mongoose = require("mongoose")

const productSchema = new mongoose.Schema({
    productName:{
        type:String,
        required:true
    },
    productCode:{
        type:String,
        required:true
    },
    groupName:{
        type:String,
        required:true
    },
    groupCode:{
        type:String,
        required:true
    },
    taxName:{
        type:String,
        required:true
    },
    purchaseRate:{
        type:Number,
        required:true
    },
    salesRate:{
        type:Number,
        required:true
    },
    productImage:{
        type:String,
        default:""
    }
})
  
const products = mongoose.model("products",productSchema)
module.exports = products