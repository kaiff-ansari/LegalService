import materialModel from "../models/material.model.js";
import subjectModel from "../models/subject.model.js";
import imagekit from "../config/imagekit.config.js";


const uploadMaterial = async (req, res) => {
    try {
        const { title, type, subjectId, courseId, lectureUrl } = req.body;

        if (!title || !type || !subjectId || !courseId) {
            return res.status(400).json({
                message: "Title, type, subjectId and courseId are required"
            });
        }

      
        const subjectExists = await subjectModel.findById(subjectId);
        if (!subjectExists) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        let fileUrl = null;
        let fileId = null;

        
        if (type === "PDF") {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload a PDF file"
                });
            }

            const response = await imagekit.upload({
                file: req.file.buffer,
                fileName: req.file.originalname,
                folder: "/study-materials"
            });

            fileUrl = response.url;
            fileId = response.fileId;
        }

        
        if (type === "Lecture") {
            if (!lectureUrl) {
                return res.status(400).json({
                    message: "Please provide lecture URL"
                });
            }
        }

        const material = new materialModel({
            title,
            type,
            fileUrl,
            fileId,
            lectureUrl: type === "Lecture" ? lectureUrl : null,
            subjectId,
            courseId,
            uploadedBy: req.user.id
        });

        await material.save();

        return res.status(201).json({
            message: "Material uploaded successfully",
            material
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error uploading material",
            error: error.message
        });
    }
};



const getMaterialsBySubject = async (req, res) => {
    try {
        const { subjectId } = req.params;

        
        const subjectExists = await subjectModel.findById(subjectId);
        if (!subjectExists) {
            return res.status(404).json({
                message: "Subject not found"
            });
        }

        const materials = await materialModel
            .find({ subjectId })
            .sort({ createdAt: 1 });

        return res.status(200).json({
            message: "Materials fetched successfully",
            total: materials.length,
            materials
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching materials",
            error: error.message
        });
    }
};



const getMaterialsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const materials = await materialModel
            .find({ courseId })
            .populate("subjectId", "name")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            message: "Materials fetched successfully",
            total: materials.length,
            materials
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching materials",
            error: error.message
        });
    }
};



const deleteMaterial = async (req, res) => {
    try {
        const material = await materialModel.findByIdAndDelete(req.params.id);

        if (!material) {
            return res.status(404).json({
                message: "Material not found"
            });
        }

        return res.status(200).json({
            message: "Material deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error deleting material",
            error: error.message
        });
    }
};


export default {
    uploadMaterial,
    getMaterialsBySubject,
    getMaterialsByCourse,
    deleteMaterial
};