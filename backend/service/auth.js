require("dotenv").config()
const jwt = require("jsonwebtoken")
const secret_key = process.env.Secret_key

function setUser(User){
    const payload = {
        _id: User._id,
        name: User.name,
        email: User.email
    }
    const token = jwt.sign(payload,secret_key,{expiresIn: "7d"})
    return token
}

function getUser(token){
    try {
        return jwt.verify(token, secret_key)
    } catch {
        return null
    }
}

module.exports = {setUser,getUser}