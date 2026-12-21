const mongoose = require("mongoose")

function connectdb(mongourl){
    return mongoose.connect(mongourl)
                   .then(()=>console.log("MongoDB connected"))
                   .catch((err)=>console.log("Error detected ",err))
}

module.exports = connectdb