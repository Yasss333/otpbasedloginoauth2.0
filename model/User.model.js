import mongoose from "mongoose";

const userSchema=new mongoose.Schema({
    name:String,
    email:String,
    password:String,
    role:{
        type:String,
        emum:["user", "Admin"],
        default:"user",
     },
     isverified :{
       type:Boolean,
       default:false
    },
       verificationToken:{
           type:String,
        }
    ,
       verification_Reset_Token:{
           type:String,
        },

       verificationToken_Expiry:{
           type:Date,
        }
},{
    timestamps:true
})



const User=mongoose.model("User", userSchema)

export default User;