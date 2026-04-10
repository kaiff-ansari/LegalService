import caseModel from "../models/case.model.js";

import imagekit from "../config/imagekit.config.js";

// Get all assigned cases
const getMyCases = async (req, res) => {
    try {
        const cases = await caseModel.find({ assignedTo: req.user.id })
            .populate("client", "username email")
            .populate("createdBy", "username email")
            .populate("legalResources.uploadedBy", "username email");

        res.status(200).json({
            message: "Your cases fetched successfully",
            total: cases.length,
            cases
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching cases",
            error: error.message
        });
    }
};

//  Get single assigned case
const getMyCaseById = async (req, res) => {
    try {
        const singleCase = await caseModel.findById(req.params.id)
            .populate("client", "username email")
            .populate("createdBy", "username email")
            .populate("caseFiles.uploadedBy", "username email")
            .populate("legalResources.uploadedBy", "username email");

        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Only their assigned case
        if (singleCase.assignedTo?.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied — you can only view your assigned cases"
            });
        }

        res.status(200).json({
            message: "Case fetched successfully",
            case: singleCase
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching case",
            error: error.message
        });
    }
};

//  Get legal resources of assigned case
const getLegalResources = async (req, res) => {
    try {
        const singleCase = await caseModel.findById(req.params.caseId)
            .populate("legalResources.uploadedBy", "username email");

        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Only their assigned case
        if (singleCase.assignedTo?.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied — you can only view resources of your assigned cases"
            });
        }

        res.status(200).json({
            message: "Legal resources fetched successfully",
            total: singleCase.legalResources.length,
            resources: singleCase.legalResources
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching legal resources",
            error: error.message
        });
    }
};

//  Upload file to assigned case
const uploadCaseFile = async (req, res) => {
    try {
        const { caseId } = req.params;

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF file"
            });
        }

        const singleCase = await caseModel.findById(caseId);
        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Only their assigned case
        if (singleCase.assignedTo?.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only upload files to your assigned cases"
            });
        }

        //  Upload to ImageKit
        const response = await imagekit.upload({
            file: req.file.buffer,
            fileName: req.file.originalname,
            folder: "/legal-cases"
        });

        singleCase.caseFiles.push({
            fileName: req.file.originalname,
            filePath: response.url,
            fileId: response.fileId,
            uploadedBy: req.user.id,
            uploadedAt: Date.now()
        });

        await singleCase.save();

        res.status(200).json({
            message: "File uploaded successfully",
            file: {
                fileName: req.file.originalname,
                filePath: response.url,
                uploadedBy: req.user.id
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error uploading file",
            error: error.message
        });
    }
};

//  Update stage of assigned case
const updateCaseStage = async (req, res) => {
    try {
        const { caseId } = req.params;
        const { stageCase } = req.body;

        if (!stageCase) {
            return res.status(400).json({
                message: "stageCase is required"
            });
        }

        const allowedStages = [
            "Filing",
            "Under Investigation",
            "Pre-Trial",
            "Trial",
            "Judgement",
            "Closed",
            "Appeal"
        ];

        if (!allowedStages.includes(stageCase)) {
            return res.status(400).json({
                message: `stageCase must be one of: ${allowedStages.join(", ")}`
            });
        }

        const singleCase = await caseModel.findById(caseId);
        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Only their assigned case
        if (singleCase.assignedTo?.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only update stage of your assigned cases"
            });
        }

        singleCase.stageCase = stageCase;
        await singleCase.save();

        res.status(200).json({
            message: "Case stage updated successfully",
            stageCase: singleCase.stageCase
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating case stage",
            error: error.message
        });
    }
};

export default {
    getMyCases,
    getMyCaseById,
    getLegalResources,
    uploadCaseFile,
    updateCaseStage
};