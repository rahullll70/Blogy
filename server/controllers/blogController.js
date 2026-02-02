import fs from 'fs';
import imagekit from '../config/imageKit.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import main from '../config/gemini.js';

export const addBlog = async (req, res) => {
  try {
    const { title, subTitle, description, category, isPublished } = JSON.parse(
      req.body.blog
    );
    const imageFile = req.file;

    if (!title || !description || !category || !imageFile) {
      return res.json({ success: false, message: 'Missing required fields'});
    }

    const fileBuffer = fs.readFileSync(imageFile.path);
    
    
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname, 
      folder: '/blogs',
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { quality: 'auto' },
        { format: 'webp' },
        { width: '1280' },
      ],
    });
    
    const image = optimizedImageUrl;
    
    await Blog.create({
      title,
      subTitle,
      description,
      category,
      image,
      isPublished,
    });

    fs.unlinkSync(imageFile.path);

    res.status(200).json({ success: true, message: 'Blog added successfully' });
  } catch (e) {
    console.error('Error:', e); // for debugging
    res.status(400).json({ success: false, message: e.message });
  }
};


export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({isPublished: true})
    res.status(200).json({ success: true, blogs});
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
}

export const getBlogbyId = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId)
    if(!blog) {
      return res.json({ success: false, message: 'Blog not found'})
    }
    res.status(200).json({ success: true, blog})
  } catch (e) {
    res.json({ success: false, message: e.message })
  }
}


export const deleteBlogbyId = async (req, res) => {
  try {
    const { id } = req.body;
    await Blog.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Blog deleted successfully'})
  } catch (e) {
    res.json({ success: false, message: e.message })
  }
}

export const togglePublish = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findById(id);
    blog.isPublished = !blog.isPublished
    await blog.save();
     res.status(200).json({ success: true, message: 'Blog status updated'})
  } catch (e) {
     res.json({ success: false, message: e.message })
  }
}

export const addComment = async (req, res) => {
  try {
    const {blog, name, content} = req.body;
    await Comment.create({blog, name, content});
    res.status(200).json({ success: true, message: 'Comment added for review'})
  } catch (e) {
     res.json({ success: false, message: e.message })
  }
}

export const getBlogComments = async (req, res) => {
  try {
    const {blogId} = req.body;
    const comments = await Comment.find({blog: blogId, isApproved: true}).sort({createdAt: -1})
    res.status(200).json({ success: true, message: comments})
  } catch (e) {
    res.json({ success: false, message: e.message })
  }
}

export const generateContent = async (req, res) => {
  try {
    const {prompt} = req.body
    const content = await main(prompt + ' Generate a blog content for this topic in simple text format')
    res.json({success: true, message: content})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}