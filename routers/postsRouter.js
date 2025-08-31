const express=require('express');
const postController=require('../controllers/postsController')
const {identifier} = require("../middlewares/identification");
const router=express.Router();

router.get('/all-posts',postController.getPosts);
router.get('/single-post',postController.singlePosts);
router.post('/create-post',identifier,postController.createPosts);
router.put('/update-post',identifier,postController.updatePosts);
router.delete('/delete-post',identifier,postController.deletePosts);




module.exports=router;
