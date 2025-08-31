const express=require('express');
const authController=require('../controllers/authController')
const {identifier} = require("../middlewares/identification");
const router=express.Router();
// router.post('/signup',(req,res)=>
// {
//     res.json({message:'signup successful'})
// })
router.post('/signup',authController.signup);
router.post('/signin',authController.signin);
router.post('/signout',identifier,authController.signout);
router.patch('/send-verification-code',identifier,authController.sendVerificationCode);
router.patch('/verifyCode',identifier,authController.verificationcode);
router.patch('/changepassword',identifier,authController.changepassword);
router.patch('/sendForgotPasswordCode',authController.sendForgotPasswordCode);
router.patch('/verificationPasswordcode',authController.verificationPasswordcode);





module.exports=router;
