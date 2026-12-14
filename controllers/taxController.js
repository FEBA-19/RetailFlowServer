const taxes = require("../models/taxModel")

exports.getTaxController = async(req,res)=>{
    console.log("Inside Tax Controller!!");
    try {
      const tax = await taxes.find()
      return res.status(200).json(tax)
    } catch (error) {
       res.status(500).json(error) 
       console.log(error)  
    }
}