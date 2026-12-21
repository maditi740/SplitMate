const mongoose = require("mongoose")

const expenseSchema = mongoose.Schema({
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "grp",
        required: true
    },
    description: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    paidBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    splits: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
        share: { type: Number, required: true }
    }]
},{
    timestamps: true,
})

const Expense = mongoose.model("expense",expenseSchema)

module.exports = Expense