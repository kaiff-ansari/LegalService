import subjectModel from "../models/subject.model.js";
import courseModel from "../models/course.model.js";


const addSubject = async (req, res) => {
    try {
        const { name, course } = req.body;

        if (!name || !course) {
            return res.status(400).json({
                message: "Name and course are required"
            });
        }

        
        const courseExists = await courseModel.findById(course);
        if (!courseExists) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const subject = new subjectModel({
            name,
            course
        });

        await subject.save();

        return res.status(201).json({
            message: "Subject added successfully",
            subject
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error adding subject",
            error: error.message
        });
    }
};



const getSubjectsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        
        const courseExists = await courseModel.findById(courseId);
        if (!courseExists) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const subjects = await subjectModel
            .find({ course: courseId })
            .sort({ createdAt: 1 });

        return res.status(200).json({
            message: "Subjects fetched successfully",
            total: subjects.length,
            subjects
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching subjects",
            error: error.message
        });
    }
};

const getPublicSubjectsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const courseExists = await courseModel.findById(courseId).select("_id isPublished");
        if (!courseExists) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (!courseExists.isPublished) {
            return res.status(200).json({
                message: "Subjects fetched successfully",
                total: 0,
                subjects: []
            });
        }

        // Public listing for navigation/marketing only. Materials remain protected.
        const subjects = await subjectModel
            .find({ course: courseId })
            .select("_id name")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            message: "Subjects fetched successfully",
            total: subjects.length,
            subjects
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching subjects",
            error: error.message
        });
    }
};



const deleteSubject = async (req, res) => {
    try {
        const subject = await subjectModel.findByIdAndDelete(req.params.id);

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        return res.status(200).json({
            message: "Subject deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error deleting subject",
            error: error.message
        });
    }
};


export default { addSubject, getSubjectsByCourse, getPublicSubjectsByCourse, deleteSubject };