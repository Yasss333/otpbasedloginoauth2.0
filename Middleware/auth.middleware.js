import jwt, { decode } from "jsonwebtoken";

export  const islogged    =async (req,res,next) => {
    try {
        console.log(req.cookies);
        let token =req.cookies?.token

        console.log('Token Found: ',token ?"YES": "NO");

        if (!token) {
            console.log("NO token ");
            
            return res.status(400).json({
                success:false,
                message:"Authentication Failed"
            })
        }

       
         const decoded=jwt.verify(token,process.env.JWT_SECRET)
         console.log("DEcoded value ",decoded);
         
         req.user=decoded;
 
         
         return res.status(200).json({
         user:req.user
             
            })
            next()
       }
        
        
     catch (error) {
        return res.status(500).json({
            success:false,
            message:"Ser ver side errror"
        })
    }

    next()
}