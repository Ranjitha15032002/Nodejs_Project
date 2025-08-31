//console.log("helorrr")
const express = require('express');
require('dotenv').config();

const helmet = require('helmet');
const cors= require('cors');
const cookieParser= require("cookie-parser")
const mongoose=require('mongoose');
const authRouter=require('./routers/authRouter');
const postsRouter=require('./routers/postsRouter');
const app = express();
app.use(cors())
app.use(helmet())
app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({extended:true}))
mongoose.connect(process.env.MONGO_URL)
    .then(()=>
{
   console.log("database connected")
}).catch(err=>
{
    console.log(err);
});
// mongoose.connect(process.env.MONGO_URL)
//   .then(() => console.log("✅ Database connected"))
//   .catch(err => console.error("❌ Database error:", err));
app.use('/api/auth',authRouter);
app.use('/api/posts',postsRouter)
app.get('/',(req,res)=>
{
    res.json({message:"hello from server"});
});
app.listen(process.env.PORT,()=>{
    console.log('listening from port');
});