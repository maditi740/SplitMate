const express  = require("express")
const route = express.Router()
const User = require("../Models/users")
const bcrypt = require("bcrypt")
const {setUser} = require("../service/auth")

route.post("/signup",async (req,res)=>{
    try{
        const body = req.body
        await User.create({
            name: body.name,
            email: body.email,
            password: body.password
        })
        return res.status(201).json({ message: "Signed up" })
    }
    catch (err) {
        if (err.code === 11000) return res.status(409).json({ error: "Email already registered" })
        console.log(err)
        return res.status(500).json({ error: "Something went wrong" })
    }
})

route.post("/signin",async (req,res)=>{
    try{
        const body = req.body

        const user = await User.findOne({email: body.email})
        if(!user) return res.status(401).json({ error: "Invalid email or password" })
        
        const isMatch = await bcrypt.compare(body.password,user.password)
        if(!isMatch) return res.status(401).json({ error: "Invalid email or password" })
        
        const token = setUser(user)
        res.cookie("uid", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({ message: "Logged in" })
    }
    catch (err) {
        console.log(err)
        return res.status(500).json({ error: "Something went wrong" })
    }
    
})

route.post("/logout",(req,res)=>{
    res.clearCookie("uid", {
        httpOnly: true,
        secure: true,
        sameSite: "none"
    });
    res.json({message: "Logged out"})
})



module.exports = route