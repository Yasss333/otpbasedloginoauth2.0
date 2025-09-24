import { error } from "console";
import User from "../model/User.model.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
dotenv.config();

const register = async (req, res) => {
//   console.log("Headers:", req.headers);
//   console.log("Body:", req.body);

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }
//   res.json({ message: "Received", name, email, password });
 
try {
  const existingUser=await   User.findOne({email})
  if (existingUser) {
    return res.status(400).json({
        message:"User already exit "
    })
  }

  const user=await User.create({
    name, email , password
  })
  if (!user) {
    return res.status(400).json({
        mesage:"user not regsitered "
    })
  }

  const token = crypto.randomBytes(32).toString("hex");
  console.log(token);
  user.verificationToken=token

  await user.save()
  
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.MAILTRAP_USERNAME,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });
   
  const mailOption = {
    from: process.env.MAILTRAP_SENDER,
    to: user.email,
    subject: "Verfiy email ",
    text: `please click the following link ${process.env.BASE_URL}/api/v1/users/verfiy${token}`, // plain‑text body
    html: `<b>please click the following link ${process.env.BASE_URL}/api/v1/users/verfiy${token}</b>`, // HTML body
  };

  await transporter.sendMail(mailOption)
  res.status(200).json({
    message:"User Registered Succesfully ",
    success:true,
  })
}

catch (err) {
    res.status(400).json({
      message:"User registered successfully ",
      error,
    })
}
};

const verifyUser =async (req, res)=>{
  const{Token}=req.params;
  if (!Token) {
    return res.send(400).json({
      message:"Invalid Token ",
    })
  }
   const user =await User.findOne({verificationToken:Token})
   if (!user) {
    return res.send(400).json({
      message:"Invalid Token "
    })

   }
   user.isverified=true,
   user.verificationToken=undefined,
   await  user.save()

}

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "ALL fields required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Please SignUP" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Please Enter Correct Password" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    const cookieOption = {
      httpOnly: true,
      secure: false, // change to true when deploying with HTTPS
      maxAge: 24 * 60 * 60 * 1000,
    };

    res.cookie("token", token, cookieOption);

    res.status(200).json({
      success: true,
      message: "Login Succesfull",
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(400).json({
      message: "Login Failed",
      error: error.message,
    });
  }
};

const logout = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    secure: true,
    maxAge: 0, // cookie expires immediately
  });

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

const getme=async (req, res)=>{
try {
  // const data =req.user;
  // console.log("Reached Profile level ",data);
  const user=await User.findById(req.user.id).select('-password')
  
  if (!user) {
    return res.status(400).json({
      message:"User not vlaid"
      ,
      success:false
    })
  }
  res.status(200).json({
    success:true,
    user
  })
} catch (error) {
  res.status(400).json({
    message: "Cannot view Profile ",
    error,
  });
}
}


const forgotpassword=async (req, res)=>{
  const{email}=req.body;
  try {
     const user=await User.findOne({email});
     if (!user) {
      return res.status(400).json({
        message:"Please SignUp First ",
        success:false
      })
     }
     const token = crypto.randomBytes(32).toString("hex");
     user.verification_Reset_Token=token;
     user.verificationToken_Expiry=Date.now()+10*60*1000;

     await user.save();

     const transporter = nodemailer.createTransport({
       host: process.env.MAILTRAP_HOST,
       port: process.env.MAILTRAP_PORT,
       secure: false, // true for 465, false for other ports
       auth: {
         user: process.env.MAILTRAP_USERNAME,
         pass: process.env.MAILTRAP_PASSWORD,
       },
     });

     const mailOption = {
       from: process.env.MAILTRAP_SENDER,
       to: user.email,
       subject: "Forgot Password ",
       text: `please click the following link ${process.env.BASE_URL}/api/v1/users/forgotp${token}`, // plain‑text body
       html: `<b>please click the following link ${process.env.BASE_URL}/api/v1/users/forgotp${token}</b>`, // HTML body
     };

     await transporter.sendMail(mailOption);
      res.status(200).json({
        message: "FOrgot Password Link Send",
        success: true,
      });

  } catch (error) {
    return res.status(400).json({
      message:error.message,
      success:true
    })
  }
}

// Reset Password
const resetpassword = async (req, res) => {
  try {
    const { token } = req.params; // token comes from URL
    const { password } = req.body; // new password from body

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    // Find user by token and check expiry
    const user = await User.findOne({
      verification_Reset_Token: token,
      verificationToken_Expiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;

    // Clear reset fields
    user.verification_Reset_Token = undefined;
    user.verificationToken_Expiry = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while resetting password",
    });
  }
};



export { register, login, verifyUser,logout, getme,forgotpassword,resetpassword};
