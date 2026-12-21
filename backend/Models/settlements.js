const mongoose = require("mongoose")

const settlementSchema = mongoose.Schema({
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "grp",
        required: true
    },
    from: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    amount: {
        type: Number,
        required: true
    }
},{
    timestamps: true
})

const Settlement = mongoose.model("settlement", settlementSchema)

module.exports = Settlement