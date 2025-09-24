import express from "express" ;
import dotenv from "dotenv"; 
import cors from "cors";   
import db from "./utils/db.js"
import router from "./Routes/user.routues.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app=express();

// ✅ Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    cors({
        origin:'http://localhost:3000',
        methods:['GET', 'POST', 'DELETE','OPTIONS']
            

    })
)

const port = process.env.PORT || 4000;

app.get("/", (req, res) => {
  res.send("Yash !") ;
}) ;

app.get("/yash", (req, res)=>{
    res.send("Hello Yash ! ");
}) ;

app.get("/chai", (req, res)=>{
    res.send("Ye lo Chai ☕");
}) ;

db();


// User routes 
app.use("/api/v1/users", router)

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
