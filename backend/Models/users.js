const mongoose = require("mongoose")
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
    }
},{
    timestamps: true
})

UserSchema.pre("save",async function(){
    if(!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password,10)
})

const User = mongoose.model("user",UserSchema)

module.exports = User