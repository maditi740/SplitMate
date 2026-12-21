const express  = require("express")
const route = express.Router()
const Expense = require("../Models/expenses")
const Grp = require("../Models/groups")
const User = require("../Models/users")
const Settlement = require("../Models/settlements")

route.post("/add",async(req,res)=>{
    try{
        const body = req.body
        console.log(req.body)
        //verified that such grp exists
        const group = await Grp.findOne({_id: body._id, members: req.user._id})
        if(!group) return res.status(404).json({error: "Group not found"})

        //people provided in splits...otherwise all the members of the grp
        const people = body.splitBetween?.length? body.splitBetween: group.members.map(String)

        //each person is a member of the grp
        const allValid = people.every((id)=>group.members.includes(id))
        if (!allValid) return res.status(400).json({ error: "Some users are not in this group" })

        const n = people.length
        const base = Math.floor(body.amount/n)     
        const extra = (body.amount)%n                 //extra paise left

        const splits = []       
        for (let i = 0; i < people.length; i++) {
            let share = base            
            if (i < extra) share = share + 1          // the first few people get 1 extra paisa    
            
            splits.push({ user: people[i], share: share })
        }

        const expense = await Expense.create({
            group: group._id,
            description: body.description,
            amount: body.amount,
            paidBy: req.user._id,
            splits
        })

        return res.status(200).json(expense)
    }
    catch(error){
        console.log(error);
        return res.status(500).json({error: "Something went wrong"})
    }
    
})

route.get("/:grpid",async (req,res)=>{
    try{
        const gid = req.params.grpid
    
        const group = await Grp.findOne({_id: gid,members: req.user._id})
        if(!group) return res.status(404).json({error: "Group not found"})

        const exp = await Expense.find({group: gid})
                             .populate("paidBy", "name email")
                             .populate("splits.user", "name email")

        return res.status(200).json(exp)
    }catch(error){
        console.log(error);
        return res.status(500).json({error: "Something went wrong"})
    }
})

route.get("/balances/:grpid",async (req,res)=>{
    try{
        const group = await Grp.findOne({_id: req.params.grpid,members: req.user._id}).populate("members", "name")
        if(!group) return res.status(404).json({error: "Group not found"})

        const exp = await Expense.find({group: group._id})

        //what are we gonna return 
        const result = group.members.map((m) => {
            return {
                user: m._id,
                name: m.name,
                balance: 0
            }
        })

        //owes is an object with each key has values as objects
        const owes = {}
        function addDebt(debtor,creditor,amount){
            if (!owes[debtor]) owes[debtor] = {}
            owes[debtor][creditor] = (owes[debtor][creditor] || 0) + amount
        }

        //to get user from id
        const byUser = {}
        for (const r of result) {
            byUser[r.user.toString()] = r
        }

        //hr ek user ka total - balance aut owes to whom maintain 
        exp.forEach((ex)=>{
            const payer = ex.paidBy
            ex.splits.forEach((spl)=>{
                const mem = spl.user
                byUser[mem.toString()].balance -= spl.share
                byUser[payer.toString()].balance += spl.share

                //who owes whom adding
                if (spl.user.toString() !== ex.paidBy.toString()){
                    addDebt(spl.user.toString(), ex.paidBy.toString(), spl.share)
                }
            })
        })

        // kisne kise kitna pay kra - uske baat ka update
        const settlements = await Settlement.find({ group: group._id })
        settlements.forEach((s) => {
            byUser[s.from.toString()].balance += s.amount
            byUser[s.to.toString()].balance -= s.amount

            addDebt(s.from.toString(), s.to.toString(), -s.amount)
        })

        // if both owe to each other - cancel it out
        for(const a of Object.keys(owes)){
            for(const b of Object.keys(owes[a])){
                const ab = owes[a][b]
                const ba = (owes[b] && owes[b][a]) || 0
                const net = ab - ba

                if(!owes[b]) owes[b] = {}
                owes[a][b] = net>0? net: 0
                owes[b][a] = net<0? -net: 0
            }
        }

        // hr ek user ka result m owes v hona chahiye ki whom it owes
        result.forEach((r) => {
            const id = r.user.toString()
            r.owes = []

            for (const creditorId of Object.keys(owes[id] || {})) {
                const amount = owes[id][creditorId]
                if (amount > 0) {
                    r.owes.push({
                        to: creditorId,
                        name: byUser[creditorId].name,
                        amount: amount
                    })
                }
            }
        })
        return res.json(result)
    }
    catch(error){
        console.log(error);
        return res.status(500).json({error: "Something went wrong"})
    }
    
})


module.exports = route

