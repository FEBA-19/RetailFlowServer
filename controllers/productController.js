const products = require("../models/productModel")
const taxes = require("../models/taxModel")

exports.createProductController = async(req,res)=>{
    console.log("createProductController");
    const {productName,productCode,groupName,groupCode,taxName,purchaseRate} = req.body
    try {
      const existingProduct = await products.findOne({$or:[{productName},{productCode}]})
      if(existingProduct){
        return res.status(409).json("Product Already exists!!")
      }
      const taxData = await taxes.findOne({taxName})
        if(!taxData){
            return res.status(404).json("Tax Not Found!!")
        }
      const salesRate = Number(purchaseRate) + (Number(purchaseRate) * taxData.taxRate / 100)
      const newProduct = await products.create({productName,productCode,groupName,groupCode,taxName,purchaseRate,salesRate,productImage: req.file ? req.file.filename : ""})
      return res.status(201).json(newProduct)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.getProductController = async(req,res)=>{
    console.log("Inside getProductController");
    try {
      const productData = await products.find() 
      return res.status(200).json(productData)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.editProductController = async(req,res)=>{
    console.log("Inside editProductController");
    const {productName,productCode,groupName,groupCode,taxName,purchaseRate} = req.body
    const {id} = req.params
    try {
      const existingProduct = await products.findOne({$or:[{productName},{productCode}],_id:{$ne:id}}) 
      if(existingProduct){
        return res.status(409).json("Product Already Exists!!")
      }
      const taxData = await taxes.findOne({taxName})
        if(!taxData){
            return res.status(404).json("Tax Not Found!!")
        }
      const salesRate = Number(purchaseRate) + (Number(purchaseRate) * taxData.taxRate / 100)
      const updateData = {
        productName,
        productCode,
        groupName,
        groupCode,
        taxName,
        purchaseRate,
        salesRate
      }

      if(req.file){
        updateData.productImage = req.file.filename
      }
      const updatedData = await products.findByIdAndUpdate(id,updateData,{new:true})
      return res.status(200).json(updatedData)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

