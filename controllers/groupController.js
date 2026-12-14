const groups = require("../models/groupModel")
const products = require("../models/productModel")

exports.createGroupController = async(req,res)=>{
    console.log("Inside createGroupController");
    const {groupName,groupCode} = req.body
    try {
      const existingGroup = await groups.findOne({$or:[{groupName},{groupCode}]})
      if(existingGroup){
        return res.status(401).json("GroupName or GroupCode already exists!! ")
      }else{
        const group = await groups.create({groupName,groupCode,createdBy:req.payload})
        return res.status(201).json(group)
      }
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.getGroupController = async(req,res)=>{
    console.log("Inside getGroupController!!");
    try {
      const group = await groups.find()
      return res.status(200).json(group)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);   
    }
}

exports.editGroupController = async(req,res)=>{
    console.log("Inside editGroupController");
    const {groupName,groupCode} = req.body
    const {id} = req.params
    try {
      const existingData = await groups.findOne({$or:[{groupName},{groupCode}],_id: {$ne: id}})
      if(existingData){
        return res.status(409).json("Group Already Exists!!")
      }
      else{
        const newData = await groups.findByIdAndUpdate(id,{groupName,groupCode},{new:true})
        return res.status(200).json(newData)
      }
    } catch (error) {
        res.status(500).json(error)
        console.log(error);
    }
}

exports.deleteGroupController = async(req,res)=>{
  console.log("inside deleteGroupController");
  const {id} = req.params
  try {
    const existingGroup = await groups.findById(id)
    if(!existingGroup){
      return res.status(404).json("Group Not Found!!")
    }
    const existingProduct = await products.findOne({groupName:existingGroup.groupName})
    if(existingProduct){
      return res.status(409).json("Cannot Delete!! This group is already in use!!")
    }
    const deletedGroup = await groups.findByIdAndDelete(id)
    return res.status(200).json({
      message: "Group Deleted Successfully!!",
      group: deletedGroup
    })
  } catch (error) {
    res.status(500).json(error)
    console.log(error);
  }
}
