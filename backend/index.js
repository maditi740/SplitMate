require("dotenv").config({ path: __dirname + "/.env" })
require("dotenv").config({ path: __dirname + "/.env" })

const cors = require("cors")

const express = require("express")
const app = express()
const PORT = process.env.PORT || 5000
const connectdb = require("./connection.js")
const check = require("./Middleware/checkUser.js")
const cookieParser = require("cookie-parser")//******************** */
const UserRoute = require("./Routes/users.js")
const GrpRoute = require("./Routes/groups.js")
const ExpenseRoute = require("./Routes/expenses.js")
const SettlementRoute = require("./Routes/settlements.js")

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://splitmate-nine-rosy.vercel.app"
    ],
    credentials: true
}));

console.log("Mongo_URL exists:", Boolean(process.env.Mongo_URL))
connectdb(process.env.Mongo_URL)


app.use(express.json())
app.use(express.urlencoded({extended: false}))
app.use(cookieParser())

app.use("/user",UserRoute)

app.use(check("uid"))

app.use("/group",GrpRoute)
app.use("/expense",ExpenseRoute)
app.use("/settle",SettlementRoute)

app.get('/',(req,res)=>{
    console.log("Route working");
})

app.listen(PORT, ()=> {console.log("Server connected at port "+PORT)})
