const Joi=require('joi');
exports.signupSchema=Joi.object({
    email:Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({
            tlds:{allow:['com','net']},

        }),
    password:Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))


});
exports.signinSchema=Joi.object({
    email:Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({
            tlds:{allow:['com','net']},

        }),
    password:Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))


});

exports.acceptcodeschema=Joi.object({
   email:Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({
            tlds:{allow:['com','net']},

        }),
    providedcode:Joi.number().required(),
});


exports.changepasswordSchema=Joi.object({
    newPassword:Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$')),
    oldPassword:Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$')),


});

exports.acceptFPSchema=Joi.object({
    email:Joi.string()
        .min(6)
        .max(60)
        .required()
        .email({
            tlds:{allow:['com','net']},

        }),
    providedcode:Joi.number().required(),
    newPassword:Joi.string()
        .required()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$'))
});

exports.createPostsSchema=Joi.object({
    title:Joi.string()
        .min(3)
        .max(60)
        .required(),
    description:Joi.string()
        .min(3)
        .max(600)
        .required(),
        userId:Joi.string().required()

});