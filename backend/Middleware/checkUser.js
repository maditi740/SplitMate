const {getUser} = require("../service/auth")

function check(cookieName){
    return (req,res,next)=>{
        const token = req.cookies?.[cookieName]   //cookie[uid]
        
        if(!token) return res.status(401).json({ error: "Please log in" })
        
        const user = getUser(token)
        if(!user) return res.status(401).json({ error: "Invalid or Expired token" })
        
        req.user = user
        return next()
    }
}

module.exports = check