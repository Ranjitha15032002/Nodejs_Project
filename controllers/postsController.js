const Post=require('../models/postsModel')
const {createPostsSchema}=require('../middlewares/validator')



//get posts
exports.getPosts=async(req,res)=>{
    //console.log("hello")
    const{page}=req.query;
    const postsPerPage=10;
    try{
        let pageNum=0;
        if(page<=1){
            pageNum=0
        }else{
            pageNum=page-1
        }
        const result=await Post.find().sort({createdAt:-1}).skip(pageNum*postsPerPage).limit(postsPerPage).populate({
            path:'userId',
            select:'email'
        })
        res.status(200).json({success:true,message:'posts',data:result});
    }catch(error){
        console.log(error);
    }
}



//create posts
exports.createPosts=async (req,res)=>
{
    const{title,description}=req.body;
    const{userId}=req.user;
    try{
        const{error,value}=createPostsSchema.validate({
            title,
            description,
            userId,
        });
        if(error){
            return res
                .status(401)
                .json({success:false,message:error.details[0].message});

        }
        const result=await Post.create({
            title,description,userId
        })
        res.status(201).json({success:true,message:'posts created',data:result});
    }catch(error){
        console.log(error)
    }
}


exports.singlePosts=async(req,res)=>{
    //console.log("hello")
    const{_id}=req.query;

    try{

        const existingPost=await Post.findOne({_id}).populate({
            path:'userId',
            select:'email'
        })
         if(!existingPost){
            return res.status(404)
                .json({success:false,message:"post not found"});
        }
        res.status(200).json({success:true,message:'single post',data:existingPost});
    }catch(error){
        console.log(error);
    }
}

exports.updatePosts=async (req,res)=>
{
    const{_id}=req.query;
    const{title,description}=req.body;
    const{userId}=req.user;
    try{
        const{error,value}=createPostsSchema.validate({
            title,
            description,
            userId,
        });
        if(error){
            return res
                .status(401)
                .json({success:false,message:error.details[0].message});

        }
        const existingPost=await Post.findOne({_id})
        if(!existingPost){
            return res.status(404)
                .json({success:false,message:"post not found"});
        }
        if(existingPost.userId.toString()!==userId){
            return res.status(404).json({success:false,message:"not authorized"})
        }
        existingPost.title=title;
            existingPost.description=description;
            const result=await existingPost.save()

        res.status(200).json({success:true,message:'posts updated',data:result});
    }catch(error){
        console.log(error)
    }
}

exports.deletePosts=async (req,res)=>
{
    const{_id}=req.query;

    const{userId}=req.user;
    try{

        const existingPost=await Post.findOne({_id})
        if(!existingPost){
            return res.status(404)
                .json({success:false,message:"post already not found"});
        }
        if(existingPost.userId.toString()!==userId){
            return res.status(404).json({success:false,message:"not authorized"})
        }

        await Post.deleteOne({_id})

        res.status(200).json({success:true,message:'posts ddeleetd'});
    }catch(error){
        console.log(error)
    }
}






