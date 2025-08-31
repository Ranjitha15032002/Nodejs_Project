// const {hash}=require("bcryptjs")
// exports.doHash=(value,saltValue)=>
// {
//     const result=hash(value,saltValue);
//     return result;
// };
const {createHmac}=require('crypto');
const { hash,compare } = require("bcryptjs");

exports.doHash = async (value, saltValue) => {
    const result = await hash(value, saltValue);
    return result;
};
exports.doHashValidation=async(value,hashedValue)=>
{
    const result= await compare(value,hashedValue)
    return result;
}
exports.hmacProcess=(value,key)=>
{
    const res=createHmac('sha256',key).update(value).digest('hex')
    return res
}