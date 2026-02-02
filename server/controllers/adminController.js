import jwt from "jsonwebtoken";
import Blog from "../models/Blog.js";
import Comment from "../models/Comment.js";

export const adminLogin = (req, res) => {
    try {
        const {email, password} = req.body;
        if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({success: false, message: "Invalid Creadentials"});
        }
        const token =jwt.sign({email}, process.env.JWT_SECRET);
        res.status(200).json({success: true, token}) 
    } catch (e) {
        res.status().json({secuss: false, message: e.message })
    }
}

export const getAllBlogsAdmin = async (req, res) => {
    try {
        const blogs = await Blog.find({}).sort({createdAt: -1})
         res.status(200).json({success: true, blogs})
    } catch (e) {
        res.status().json({success: false, message: e.message })
    }
} 

export const getAllComments = async (req, res) => {
    try {
        const comments = await Comment.find({}).populate('blog').sort({createdAt: -1})
         res.status(200).json({success: true, comments})
    } catch (e){
        res.status().json({success: false, message: e.message })
    }
}

export const getDashboard = async (req, res) => {
    try {
        const recentBlogs = await Blog.find({}).sort({createdAt: -1}).limit(5)
        const blogs = await Blog.countDocuments();
        const comments = await Comment.countDocuments();
        const drafts = await Blog.countDocuments({isPublished: false})
        
        const dashboardData = { recentBlogs, blogs, comments, drafts}
         res.status(200).json({seccess: true, dashboardData})
    } catch (e) {
        res.status().json({secuss: false, message: e.message })
    }
}

export const deleteCommentById = async (req, res) => {
    try {
        const {id} = req.body;
        await Comment.findByIdAndDelete(id);
        await Comment.deleteMany({blog: id})
        res.json({ success: true, message: 'Comment deleted successfully'})
    } catch (e) {
        res.status().json({secuss: false, message: e.message })
    }
}

export const approvedCommentById = async (req, res) => {
    try {
        const {id} = req.body;
        await Comment.findByIdAndUpdate(id, {isApproved: true});
        res.json({ success: true, message: 'Comment approved successfully'})
    } catch (e) {
        res.status().json({secuss: false, message: e.message })
    }
}