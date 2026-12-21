const mongoose = require("mongoose")

const GrpSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "user"
    },
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }]
})

const Grp = mongoose.model("grp",GrpSchema)

module.exports = Grp