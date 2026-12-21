const express  = require("express")
const route = express.Router()
const Grp = require("../Models/groups")
const User = require("../Models/users")

route.post("/create",async (req,res)=>{
    try{
        const body = req.body

        if(!(body.name)) return res.status(400).json({msg: "Group name is required"})
        
        const grp = await Grp.create({
            name: body.name,
            createdBy: req.user._id,
            members: [req.user._id]
        })
        return res.status(201).json({msg: "Group created successfully",grp})
    }
    catch(err){
        console.log(err);
        return res.status(500).json({error: "Something went wrong"})
    }
})


route.post("/add",async (req,res)=>{
    try{
        const body = req.body

        //checked valid grp nd email
        const group = await Grp.findOne({_id: body._id, members: req.user._id})  //aisa grp jisme add krne wala ek member ho
        if(!group) return res.status(400).json({error: "Choose a group"})
        if(!body.email) return res.status(400).json({error: "Enter a valid email"})

        //user at the email is valid or not
        const adduser = await User.findOne({email: body.email.toLowerCase().trim()})
        if(!adduser) return res.status(404).json({error: "User not found"})

        //already added
        if(group.members.includes(adduser._id)) return res.status(409).json({error: "Already a member"})

        //add in the memory and save
        group.members.push(adduser._id)
        await group.save()

        return res.status(200).json(group)
    }
    catch(err){
        console.log(err);
        return res.status(500).json({error: "Something went wrong"})
    }
})


route.get("/",async (req,res)=>{
    try{
        const groups = await Grp.find({members: req.user._id})
        return res.status(200).json(groups)
    }catch(err){
        console.log(err);
        return res.status(500).json({error: "Something went wrong"})
    }
})

route.get("/:id",async (req,res)=>{
    try{

        //we are making the found grp ready to be responded...we can't show ids as the members
        // find each user_id(ref) in members and put that user's name and email here

        const Group = await Grp.findOne({_id: req.params.id, members: req.user._id})
                               .populate("members","name email")   
                               .populate("createdBy","name")

        if(!Group) return res.status(400).json({error: "Group not found"})
        return res.status(200).json(Group)
    
    }catch(err){
        console.log(err);
        return res.status(500).json({error: "Something went wrong"})
    }
})

module.exports = route