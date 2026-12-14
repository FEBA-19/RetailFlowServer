const express = require("express")
const route = new express.Router()
const userController = require("../controllers/userController")
const taxController = require("../controllers/taxController")
const groupController = require("../controllers/groupController")
const productController = require("../controllers/productController")
const salesController = require("../controllers/salesController")
const upload = require("../middlewares/multerMiddleware")
const authMiddleware = require("../middlewares/authMiddleware")

route.post("/register",userController.registerController)

route.post("/login",userController.loginController)

route.get("/tax",authMiddleware,taxController.getTaxController)

route.post("/group",authMiddleware,groupController.createGroupController)

route.get("/group",authMiddleware,groupController.getGroupController)

route.put("/group/:id",authMiddleware,groupController.editGroupController)

route.delete("/group/:id",authMiddleware,groupController.deleteGroupController)

route.post("/product",authMiddleware,upload.single("productImage"),productController.createProductController)

route.get("/product",authMiddleware,productController.getProductController)

route.put("/product/:id",authMiddleware,upload.single("productImage"),productController.editProductController)

route.post("/sales",authMiddleware,salesController.createSalesController)

route.get("/next-invoice-no", authMiddleware, salesController.getNextInvoiceNoController)

route.get("/sales",authMiddleware,salesController.getSalesController)

route.put("/sales/:id",authMiddleware,salesController.editSalesController)

route.delete("/sales/:id/:itemId",authMiddleware,salesController.deleteSalesController)

route.get("/salesstatement",authMiddleware,salesController.getSalesStatementController)

route.get("/salesdaybook",authMiddleware,salesController.getSalesDayBookController)

module.exports = route