const mongoose = require("mongoose")

const connectionString = process.env.DBCONNECTION

mongoose.connect(connectionString).then(res=>{
    console.log("DB CONNECTION SUCCESSFUL!!");
}).catch(error=>{
    console.log("DB CONNECTION FAILED!!");
    console.log(error);
})