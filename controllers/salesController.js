const sales = require("../models/salesModel")
const products = require("../models/productModel")
const taxes = require("../models/taxModel")
const counter = require("../models/counterModel")

exports.createSalesController = async(req,res)=>{
    console.log("Inside createSalesController");
    const {invoiceState,customerName,items} = req.body
    try {
        const updatedItems = []
        for(const item of items){
            const productData = await products.findById(item.productId)
            if(!productData){
                return res.status(404).json("Product Not Found!!")
            }
            const rate = item.rate !== undefined
            ? Number(item.rate)
            : productData.salesRate

            updatedItems.push({
                productId:item.productId,
                productName:productData.productName,
                quantity:item.quantity,
                rate: rate,
                amount:item.quantity*rate
            })
        }
        const netAmount = updatedItems.reduce((sum,item)=>{
            return sum+item.amount
        },0)
        // Initialize counter
        await counter.updateOne(
            {_id:"invoiceNo"},
            {$setOnInsert:{seq:999}},
            {upsert:true}
        )
        // Generate invoice number
        const counterData = await counter.findByIdAndUpdate(
            "invoiceNo",
            {$inc:{seq:1}},
            {new:true}
        )
        const invoiceNo = counterData.seq
        const newInvoice = await sales.create({invoiceNo,invoiceState,customerName,items:updatedItems,totalAmount:netAmount})
        return res.status(201).json(newInvoice)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.getNextInvoiceNoController = async(req,res)=>{
    console.log("inside getNextInvoiceNoController");
    try {
      const counterData = await counter.findById("invoiceNo")
      const nextInvoiceNo = counterData 
      ? counterData.seq+1
      : 1000
      return res.status(200).json({invoiceNo: nextInvoiceNo})
    } catch (error) {
      res.status(500).json(error)
      console.log(error);
    }
}

exports.getSalesController = async(req,res)=>{
    console.log("Inside getSalesController");
    try {
        const data = await sales.find()
        return res.status(200).json(data)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.editSalesController = async(req,res)=>{
    console.log("Inside editSalesController");
    const {invoiceNo,invoiceState,customerName,items} = req.body
    const {id} = req.params
    try {
        const existingInvoice = await sales.findOne({invoiceNo,_id:{$ne:id}})
        if(existingInvoice){
            return res.status(409).json("Invoice Already Exists!!")
        }
        const updatedItems = []
        for(const item of items){
            const productData = await products.findById(item.productId)
            if(!productData){
            return res.status(404).json("Product Not Found!!")
            }  
            const rate = item.rate !== undefined
            ? Number(item.rate)
            : productData.salesRate
            updatedItems.push({
                productId:item.productId,
                productName:productData.productName,
                quantity:item.quantity,
                rate:rate,
                amount:item.quantity*rate
            })
        }    
        const netAmount = updatedItems.reduce((sum,item)=>{
        return sum+item.amount
        },0)
        const updatedInvoice = await sales.findByIdAndUpdate(id,{invoiceNo,invoiceState,customerName,items:updatedItems,totalAmount:netAmount},{new:true})
        return res.status(200).json(updatedInvoice)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.deleteSalesController = async(req,res)=>{
    console.log("Inside deleteSalesController");
    const {id,itemId} = req.params
    try {
        const existingInvoice = await sales.findById(id)
        if(!existingInvoice){
            return res.status(404).json("Invoice Not Found!!")
        }
        const updatedItem = existingInvoice.items.filter(item=>{
            return item._id.toString() !== itemId
        })
        const netAmount = updatedItem.reduce((sum,item)=>{
            return sum+item.amount
        },0)
        const updatedInvoice = await sales.findByIdAndUpdate(id,{items:updatedItem,totalAmount:netAmount},{new:true})
        return res.status(200).json(updatedInvoice)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.getSalesStatementController = async(req,res)=>{
    console.log("Inside getSalesStatementController");
    const {fromDate, toDate} = req.query
    try {
       if(!fromDate || !toDate){
        return res.status(400).json("Please select the from and to Date!!")
       }
       const startDate = new Date(`${fromDate}T00:00:00.000`)
       const endDate = new Date(`${toDate}T23:59:59.999`)
       if(isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || startDate>endDate){
        return res.status(400).json("Invalid date range!!")
       }
       const data = await sales.find({
        invoiceState:"Completed",
        createdAt:{
        $gte:startDate,
        $lte:endDate
        }
       })
       const report = data.map(invoice=>({
         date:invoice.createdAt,
         invoiceNo:invoice.invoiceNo,
         customerName:invoice.customerName,
         netAmount:invoice.totalAmount
       }))
       const total = report.reduce((a,b)=>{return a+b.netAmount},0)
       return res.status(200).json({report,totalAmount:Number(total.toFixed(2))})
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.getSalesDayBookController =async(req,res)=>{
    console.log("Inside getSalesDaybookController");
    const {fromDate,toDate} = req.query
    try {
        if(!fromDate || !toDate){
            return res.status(400).json("Please select the from and to Date!!")
        }
        const startDate = new Date(`${fromDate}T00:00:00.000`)
        const endDate = new Date(`${toDate}T23:59:59.999`)
        if(isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || startDate>endDate){
            return res.status(400).json("Invalid date range!!")
        }
      const data = await sales.find({invoiceState:"Completed", createdAt:{$gte:startDate, $lte:endDate}}).populate("items.productId")
      let report = []
      const taxData = await taxes.find()
      data.forEach(invoice=>{
        invoice.items.forEach(item=>{
            const product = item.productId
            const taxRecord = taxData.find(t=>t.taxName === product.taxName)
            const taxRate = taxRecord ? taxRecord.taxRate : 0
            const taxableAmount = item.amount * 100 / (100 + taxRate)
            const taxAmount = item.amount-taxableAmount
            let existingProduct = report.find(p=> p.productId.toString() === product._id.toString())
            if(existingProduct){
                existingProduct.quantity += item.quantity
                existingProduct.totalAmount += taxableAmount 
                existingProduct.taxAmount += taxAmount
            }else{
              report.push({
                productId: product._id,
                productCode: product.productCode,
                productName: item.productName,
                quantity: item.quantity,
                totalAmount: taxableAmount,
                taxAmount: taxAmount
              })
            }
        })
      })
      const grandTotal = report.reduce((a,b) => {
            return a + b.totalAmount
        }, 0)

        const grandTax = report.reduce((a,b) => {
            return a + b.taxAmount
        }, 0)

        res.status(200).json({
            report,
            grandTotal: Number(grandTotal.toFixed(2)),
            grandTax: Number(grandTax.toFixed(2))
        })
    } catch (error) {
      res.status(500).json(error)
      console.log(error);
    }
}