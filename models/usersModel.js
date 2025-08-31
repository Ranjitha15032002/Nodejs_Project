const mongoose= require('mongoose');
const userSchema=new mongoose.Schema(
    {
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        unique: [true, "Email must be unique"],
        minLength: [5, "Email must have fve character"],
        lowercase: true,

    },
    password: {
        type: String,
        required: [true, "passwor dmust be provided"],
        trim: true,
        select: false,
    },
    verified: {
        type: Boolean,
        default: false,
    },
        verificationCode: {
      type: String,
      select: false,  // hide from normal queries
    },
    verificationCodeValidation: {
        type: Number,
        select: false,
    },
    forgotPasswordCode: {
        type: String,
        select: false,
    },
    forgotPasswordCodeValidation: {
        type: Number,
        select: false,
    },
},{
    timestamps:true

});
module.exports=mongoose.model("User",userSchema)