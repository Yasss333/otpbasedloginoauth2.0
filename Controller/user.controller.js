import User from "../model/User.model.js";
import crypto from "crypto";
import nodemailer from "nodemailer"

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
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: "maddison53@ethereal.email",
      pass: "jn7jnAPss4f63QBp6D",
    },
  });

} catch (err) {
    
}
};

const login = async (req, res) => {
  res.send("LOgged IN!");
};
export { register, login };
