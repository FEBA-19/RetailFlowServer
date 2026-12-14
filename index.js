require("dotenv").config()
const express = require("express")
const cors = require("cors")
const route = require("./routes/route")
require("./config/db")


const server = express()
server.use(express.json())
server.use(cors())
server.use(route)

// handling static file/folder
server.use("/uploads",express.static("./uploads"))

const PORT = process.env.PORT || 3000

server.listen(PORT,()=>{
    console.log(`Server Started on port ${PORT}`);
})
server.get("/",(req,res)=>{
    res.status(200).send(`<h1>Server Started!!</h1>`)
})