import blogModel from "../models/blog.model.js";
import Blog from "../models/blog.model.js";


const createBlog = async (req, res) => {
    try {
        const { title, content} = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const blog = new Blog({
            title,
            content,
            author: req.user.id  
        });

        await blog.save();

        res.status(201).json({
            message: "Blog created successfully",
            blog
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating blog",
            error: error.message
        });
    }
};



const getAllBlogs = async (req, res) => {
    try {
        

       const blogs = await blogModel.find()
       .populate("author", "username")
         .sort({ createdAt: -1 });


        res.status(200).json({
            message: "Blogs fetched successfully",
            total: blogs.length,
            blogs
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching blogs",
            error: error.message
        });
    }
};



const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "username");

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json({
            message: "Blog fetched successfully",
            blog
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching blog",
            error: error.message
        });
    }
};



const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndDelete(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json({
            message: "Blog deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting blog",
            error: error.message
        });
    }
};


export default {
    createBlog,
    getAllBlogs,
    getBlogById,
    deleteBlog
};