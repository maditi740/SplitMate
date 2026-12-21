const express  = require("express")
const route = express.Router()
const Settlement = require("../Models/settlements")
const Expense = require("../Models/expenses")
const Grp = require("../Models/groups")
const User = require("../Models/users")

route.post("/",async (req,res)=>{
    try{
        const {_id,to,amount} = req.body

        const group = await Grp.findOne({_id, members: req.user._id})
        if(!group) return res.status(404).json({error: "Group not found"})

        if(!Number.isInteger(amount) || amount <= 0) return res.status(400).json({error: "Enter a valid amount to pay"})
        if(!group.members.includes(to)) return res.status(404).json({error: "User not found in this group"})
        if(to == req.user._id) return res.status(400).json({error: "You can't pay yourself"})

        const settlement = await Settlement.create({
            group: group._id,
            from: req.user._id,
            to,
            amount
        })
        return res.status(201).json(settlement)
    }
    catch(error){
        console.log(error);
        return res.status(500).json({error: "Something went wrong"})
    }
    
})

module.exports = route