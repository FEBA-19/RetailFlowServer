const users = require("../models/userModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

exports.registerController = async(req,res)=>{
    console.log("Inside registerController");
    const {userEmail,password} = req.body
    try {
        const existingUser = await users.findOne({userEmail})
        if(existingUser){
          return res.status(400).json("User Already Exists!!")
        }else{
           const hashedPassword = await bcrypt.hash(password,10)
           const newUser = await users.create({userEmail,password:hashedPassword})
           res.status(201).json(newUser)
        }
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.loginController = async(req,res)=>{
    console.log("Inside loginController");
    const {userEmail,password} = req.body
    try {
      if(!userEmail || !password){
        return res.status(400).json("Please Enter the credentials!!")
      }
      const existingUser = await users.findOne({userEmail})
      if(existingUser){
        const isMatch = await bcrypt.compare(password,existingUser.password)
        if(isMatch){
          const token = jwt.sign({userEmail},process.env.JWTSECRET)
          res.status(200).json({
            user: existingUser.userEmail, token
          })
        }else{
          return res.status(401).json("Password Doesnot Match!!")
        }
    }else{
        return res.status(404).json("No User Found!!")
      }
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}