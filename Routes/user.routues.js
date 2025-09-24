import express from "express";
import { login, register, verifyUser,logout, getme, forgotpassword,resetpassword } from "../Controller/user.controller.js";
import { islogged } from "../Middleware/auth.middleware.js";
const router=express.Router();

router.post("/register",register)
router.post("/login",login)
router.get("/logout",islogged,logout)
router.get("/verfiy/:token",verifyUser)
router.get("/me",islogged, getme)
router.post("/forgotp" , forgotpassword)
router.post("/resetp/:token", resetpassword);
export  default router;