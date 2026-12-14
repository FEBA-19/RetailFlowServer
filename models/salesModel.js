const mongoose = require("mongoose")

const salesSchema = new mongoose.Schema({
  invoiceNo:{
    type:String,
    required:true
  },
  invoiceState:{
    type:String,
    required:true
  },
  customerName:{
    type:String,
    required:true
  },
  items:[
    {
      productId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"products",
        required:true
      },
      productName:{
        type:String,
        required:true
      },
      quantity:{
        type:Number,
        required:true
      },
      rate:{
        type:Number,
        required:true
      },
      amount:{
        type:Number,
        required:true
      }
    }
  ],
  totalAmount:{
    type:Number,
    required:true
  }
},{timestamps:true})

const sales = mongoose.model("sales",salesSchema)
module.exports = sales