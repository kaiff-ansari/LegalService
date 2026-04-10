import courseModel from "../models/course.model.js";

const addCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            price,
            discount = 0,
            thumbnail,
            isPublished = false  
        } = req.body;

       
        if (!title || !description || !price) {
            return res.status(400).json({
                message: "Title, description and price are required"
            });
        }

        const numericPrice = Number(price);
        const numericDiscount = Number(discount);

       
        if (numericDiscount < 0 || numericDiscount > 100) {
            return res.status(400).json({
                message: "Discount must be between 0 and 100"
            });
        }

    
        const finalPrice = numericDiscount > 0
            ? numericPrice - (numericPrice * numericDiscount / 100)
            : numericPrice;

        const course = new courseModel({
            title,
            description,
            price: numericPrice,
            discount: numericDiscount,
            finalPrice,
            thumbnail: thumbnail || null,  
            isPublished,
            createdBy: req.user.id
        });

        await course.save();

        return res.status(201).json({
            message: "Course added successfully",
            course
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error adding course",
            error: error.message
        });
    }
};



const updateCourse = async (req, res) => {
    try {
        const course = await courseModel.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const {
            title,
            description,
            price,
            discount,
            thumbnail,
            isPublished
        } = req.body;

       
        if (title) course.title = title;
        if (description) course.description = description;
        if (thumbnail) course.thumbnail = thumbnail;
        if (isPublished !== undefined) course.isPublished = isPublished;

        
        if (price !== undefined || discount !== undefined) {
            const newPrice = price !== undefined ? Number(price) : course.price;
            const newDiscount = discount !== undefined ? Number(discount) : course.discount;

            if (newDiscount < 0 || newDiscount > 100) {
                return res.status(400).json({
                    message: "Discount must be between 0 and 100"
                });
            }

            course.price = newPrice;
            course.discount = newDiscount;
            course.finalPrice = newDiscount > 0
                ? newPrice - (newPrice * newDiscount / 100)
                : newPrice;
        }

        await course.save();

        return res.status(200).json({
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error updating course",
            error: error.message
        });
    }
};



const togglePublish = async (req, res) => {
    try {
        const course = await courseModel.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        
        course.isPublished = !course.isPublished;
        await course.save();

        return res.status(200).json({
            message: `Course ${course.isPublished ? "published" : "unpublished"} successfully`,
            isPublished: course.isPublished
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error toggling publish status",
            error: error.message
        });
    }
};


const getAllCourses = async (req, res) => {
    try {
        const courses = await courseModel
            .find({ isPublished: true })
            .populate("createdBy", "username")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Courses fetched successfully",
            total: courses.length,
            courses
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching courses",
            error: error.message
        });
    }
};

const getPublicCourses = async (_req, res) => {
    try {
        // Public listing for marketing/navigation purposes only.
        // Study materials and subjects remain protected by auth.
        const courses = await courseModel
            .find({ isPublished: true })
            .select("_id title thumbnail description")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Public courses fetched successfully",
            total: courses.length,
            courses
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching public courses",
            error: error.message
        });
    }
};



const getAllCoursesAdmin = async (req, res) => {
    try {
        const courses = await courseModel
            .find()
            .populate("createdBy", "username")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Courses fetched successfully",
            total: courses.length,
            courses
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching courses",
            error: error.message
        });
    }
};



const getCourseById = async (req, res) => {
    try {
        const course = await courseModel.findById(req.params.id)
            .populate("createdBy", "username");

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course fetched successfully",
            course
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching course",
            error: error.message
        });
    }
};



const deleteCourse = async (req, res) => {
    try {
        const course = await courseModel.findByIdAndDelete(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error deleting course",
            error: error.message
        });
    }
};


export default {
    addCourse,
    updateCourse,
    togglePublish,
    getPublicCourses,
    getAllCourses,
    getAllCoursesAdmin,
    getCourseById,
    deleteCourse
};