
const jwt=require('jsonwebtoken');
const {signupSchema, signinSchema, acceptcodeschema,changepasswordSchema, acceptFPSchema} = require("../middlewares/validator");
const transport=require("../middlewares/sendMail");
const User= require("../models/usersModel");
const {doHash, doHashValidation,hmacProcess} = require("../utils/hashing");

//signup
exports.signup=async (req,res)=>{

    const {email,password}=req.body;
    try{
        const {error,value}=signupSchema.validate({email,password});
        if (error){
            return res.status(401).json({success:false,message:error.details[0].message})
        }

        const existingUser=await User.findOne({email});
        if (existingUser){

            return res.status(401).json({success:false,message:"User already exists"})
        }
        const hashedPassword=await doHash(password,12);
        const newUser=new User({
            email,
            password:hashedPassword,
        })
        const result=await newUser.save();
        result.password=undefined;
        res.status(201).json({
            success:true,message:"your account have been created successfully",
            result,

        });
    }catch(error){
        console.log(error)
    }

};

//sigin
exports.signin=async(req,res)=>
{
    const{email,password}=req.body;
    try{

        const{error,value}=signinSchema.validate({email,password});
    if (error){
        return res.status(401).json({success:false,message:error.details[0].message})

    }
    const existinguser=await User.findOne({email}).select('+password')
        if(!existinguser){
            return res.status(401).json({success:false,message:"User doss not exist ..please signup"})
        }

    const isvalid=await doHashValidation(password,existinguser.password)
        if(!res){
            return isvalid.status(401).json({success:false,message:"invalid credentials"});

        }const token=jwt.sign({
            userId:existinguser._id,
            email:existinguser.email,
            verified:existinguser.verified,
        },
            process.env.TOKEN_SECRET,
            {
                expiresIn:'8h',
            }
        );
        res.cookie('Authorization','Bearer '+token,{expires: new Date(Date.now() + 8 * 60 * 60 * 1000),httpOnly:process.env.NODE_ENV==='production',secure:process.env.NODE_ENV==='production'})
            .json({
                success:true,
                token,
                message:'Logged in success',
            });
    }
    catch (error){
        console.log(error);
    }

};

//signout
exports.signout=async (req,res)=>
{
    res.clearCookie('Authorization')
        .status(200)
        .json({success:true,message:'logged out succcessfully'});
};

//sendverification
exports.sendVerificationCode=async (req,res)=>
{
    const{email}=req.body;
    try{
        const existingUser=await User.findOne({email})
        if(!existingUser){
            return res.status(404).json({success:false,message:'user does not exist'});
        }
    if(existingUser.verified){
        return res.status(400).json({success:false,message:'user already verified'});

    }
    const codeval = Math.floor(100000 + Math.random() * 900000).toString();
        let info=await transport.sendMail(
            {
                from:process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
                to:existingUser.email,
                subject:"verification code",
      html:'<h1>'+codeval+'</h1>'
    });
        if(info.accepted[0]===existingUser.email){
            const hashedCodeValue=hmacProcess(codeval,process.env.HMAC_VERIFICATION_CODE)
            existingUser.verificationCode=hashedCodeValue;
            existingUser.verificationCodeValidation = Date.now();
            await existingUser.save()
            return res.status(200).json({success:true,message:'code sent'});

        }
        return res.status(400).json({success:true,message:'code sent failed'});

}catch(error){
        console.log(error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

//verifycode
// exports.verificationcode=async(req,res)=>
// {
//     const{email,providedcode}=req.body;
//     try{
//         const{error,value}=acceptcodeschema.validate({email,providedcode});
//         if (error){
//             return res.status(401).json({success:false,message:error.details[0].message});
//         }
//
//     const codeval=providedcode.toString();
//         const existingUser=await User.findOne({email}).select("+verificationCode +verificationCodeValidation");
//         if(!existingUser){
//             return res.status(401).json({success:false,message:'user does not exist'});
//         }
//         if(existingUser.verified){
//             return res.status(400).json({success:false,message:"your are already verified"});
//
//         }
//         if(!existingUser.verificationCode||!existingUser.verificationCodeValidation){
//             return res.status(401).json({success:false,message:'something is wrong with code'});
//         }
//         if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
//             return res.status(400).json({ success: false, message: "code has expired" });
//         }
//         const hashedCodeValue=hmacProccess(codeval,process.env.HMAC_VERIFICATION_CODE);
//         if(hashedCodeValue===existingUser.verificationCode) {
//             existingUser.verified = true;
//             existingUser.verificationCode = undefined;
//             existingUser.verificationCodeValidation = undefined;
//             await existingUser.save();
//             return res
//                 .status(200)
//                 .json({success: true, message: "your account has been verified"});
//
//         }
//         return res.status(400).json({ success: false, message: "invalid code" });
//
//     } catch (error) {
//         console.log(error);
//         return res.status(500).json({ success: false, message: "Server error" });
//     }
// };
exports.verificationcode = async (req, res) => {
    const { email, providedcode } = req.body;
    try {
        const { error, value } = acceptcodeschema.validate({ email, providedcode });
        if (error) {
            return res.status(401).json({ success: false, message: error.details[0].message });
        }

        const codeval = providedcode.toString();
        const existingUser = await User.findOne({ email }).select("+verificationCode +verificationCodeValidation");

        if (!existingUser) {
            return res.status(401).json({ success: false, message: 'user does not exist' });
        }
        if (existingUser.verified) {
            return res.status(400).json({ success: false, message: "you are already verified" });
        }
        if (!existingUser.verificationCode || !existingUser.verificationCodeValidation) {
            return res.status(401).json({ success: false, message: 'verification code not set, please request again' });
        }

        // 5 minute expiry check
        if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
            return res.status(400).json({ success: false, message: "code has expired" });
        }

        const hashedCodeValue = hmacProcess(codeval, process.env.HMAC_VERIFICATION_CODE);
        if (hashedCodeValue === existingUser.verificationCode) {
            existingUser.verified = true;
            existingUser.verificationCode = undefined;
            existingUser.verificationCodeValidation = undefined;
            await existingUser.save();

            return res.status(200).json({ success: true, message: "your account has been verified" });
        }

        return res.status(400).json({ success: false, message: "invalid code" });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

//change password
exports.changepassword=async (req,res)=>
{
    const {userId,verified}=req.user;
    const{oldPassword,newPassword}=req.body;
    try{
        const { error, value } = changepasswordSchema.validate({ oldPassword, newPassword });
        if (error) {
            return res.status(401).json({success: false, message: error.details[0].message});
        }
    if(!verified){return res.status(401).json({success: false,message:" you are not verified"});
    }
    const existingUser=await User.findOne({_id:userId}).select('+password');
    if (!existingUser) {
        return res.status(401).json({success: false, message: 'user does not exist'});
    }
    const result=await doHashValidation(oldPassword,existingUser.password)
        if(!result){
            return res.status(401).json({success:false,message:"password dd not math"});
        }
        const hashedPassword=await doHash(newPassword,12);
        existingUser.password=hashedPassword;
        await existingUser.save();
        return res.status(200).json({success:true,message:"password updated"});
    }catch(error){
        console.log(error);

    }
};


exports.sendForgotPasswordCode=async (req,res)=>
{
    const{email}=req.body;
    try{
        const existingUser=await User.findOne({email})
        if(!existingUser){
            return res.status(404).json({success:false,message:'user does not exist'});
        }

    const codeval = Math.floor(100000 + Math.random() * 900000).toString();
        let info=await transport.sendMail(
            {
                from:process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
                to:existingUser.email,
                subject:"forgot password  code",
      html:'<h1>'+codeval+'</h1>'
    });
        if(info.accepted[0]===existingUser.email){
            const hashedCodeValue=hmacProcess(codeval,process.env.HMAC_VERIFICATION_CODE)
            existingUser.forgotPasswordCode=hashedCodeValue;
            existingUser.forgotPasswordCodeValidation = Date.now() + 5 * 60 * 1000;
            await existingUser.save()
            return res.status(200).json({success:true,message:'code sent'});

        }
        return res.status(400).json({success:true,message:'code sent failed'});

}catch(error){
        console.log(error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};


exports.verificationPasswordcode = async (req, res) => {
    const { email, providedcode,newPassword } = req.body;
    try {
        const { error, value } = acceptFPSchema.validate({ email, providedcode,newPassword });
        if (error) {
            return res.status(401).json({ success: false, message: error.details[0].message });
        }

        const codeval = providedcode.toString();
        const existingUser = await User.findOne({ email }).select("+forgotPasswordCode +forgotPasswordCodeValidation");

        if (!existingUser) {
            return res.status(401).json({ success: false, message: 'user does not exist' });
        }

        if (!existingUser.forgotPasswordCode || !existingUser.forgotPasswordCodeValidation) {
            return res.status(401).json({ success: false, message: 'verification code not set, please request again' });
        }

        // 5 minute expiry check
        if (Date.now() > existingUser.forgotPasswordCodeValidation ) {
            return res.status(400).json({ success: false, message: "code has expired" });
        }

        const hashedCodeValue = hmacProcess(codeval, process.env.HMAC_VERIFICATION_CODE);
        if (hashedCodeValue === existingUser.forgotPasswordCode) {
            const hashedPassword=await doHash(newPassword,12);
            existingUser.password=hashedPassword
            existingUser.forgotPasswordCode = undefined;
            existingUser.forgotPasswordCodeValidation = undefined;
            await existingUser.save();

            return res.status(200).json({ success: true, message: "password reseted" });
        }

        return res.status(400).json({ success: false, message: "invalid code" });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
