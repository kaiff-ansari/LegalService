import caseModel from "../models/case.model.js";
import userModel from "../models/user.model.js";
import imagekit from "../config/imagekit.config.js";
import { createLog } from "./log.controller.js";

const createCase = async (req, res) => {
    try {
        const {
            caseFileNumber,
            title,
            description,
            judge,
            court,
            caseDate,
            caseFileDate,
            nextDate,
            deal,
            stageCase,
            client
        } = req.body;


        if (!caseFileNumber || !title || !description || !judge || !court || !caseDate || !stageCase || !client) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }


        const existingCase = await caseModel.findOne({ caseFileNumber });
        if (existingCase) {
            return res.status(400).json({
                message: "Case with this file number already exists"
            });
        }


        const clientUser = await userModel.findById(client);
        if (!clientUser) {
            return res.status(404).json({
                message: "Client not found"
            });
        }

        if (clientUser.role !== "client") {
            return res.status(400).json({
                message: "Provided user is not a client"
            });
        }


        const newCase = new caseModel({
            caseFileNumber,
            title,
            description,
            judge,
            court,
            caseDate,
            caseFileDate,
            deal,
            stageCase,
            client,
            nextDate,
            createdBy: req.user.id
        });

        await newCase.save();

        res.status(201).json({
            message: "Case created successfully",
            case: newCase
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating case",
            error: error.message
        });
    }
};



const assignCase = async (req, res) => {
    try {
        const { caseId } = req.params;
        const { assignedTo } = req.body;

        if (!assignedTo) {
            return res.status(400).json({
                message: "assignedTo is required"
            });
        }


        const staffMember = await userModel.findById(assignedTo);
        if (!staffMember) {
            return res.status(404).json({
                message: "Staff member not found"
            });
        }


        const allowedRoles = ["intern", "associate"];
        if (!allowedRoles.includes(staffMember.role)) {
            return res.status(400).json({
                message: "You can only assign cases to intern, or associate"
            });
        }


        const caseExists = await caseModel.findById(caseId);
        if (!caseExists) {
            return res.status(404).json({
                message: "Case not found"
            });
        }


        const updatedCase = await caseModel.findByIdAndUpdate(
            caseId,
            {
                assignedTo: staffMember._id,
                assignedRole: staffMember.role
            },
            { new: true }
        )
            .populate("client", "username email")
            .populate("assignedTo", "username email role")
            .populate("createdBy", "username email");

        await createLog({
            user: req.user,
            action: "ASSIGN_CASE",
            description: `Assigned case ${caseExists.caseFileNumber} to ${staffMember.username}`,
            ip: req.ip,
        });

        res.status(200).json({
            message: "Case assigned successfully",
            case: updatedCase
        });

    } catch (error) {
        res.status(500).json({
            message: "Error assigning case",
            error: error.message
        });
    }
};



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

        // Role check
        if (["intern", "associate"].includes(req.user.role)) {
            if (singleCase.assignedTo?.toString() !== req.user.id) {
                return res.status(403).json({
                    message: "You can only upload files to your assigned cases"
                });
            }
        }

        //  Upload to ImageKit
        const response = await imagekit.upload({
            file: req.file.buffer,
            fileName: req.file.originalname,
            folder: "/legal-cases"
        });


        singleCase.caseFiles.push({
            fileName: req.file.originalname,
            filePath: response.url,   //  CHANGE HERE
            fileId: response.fileId,  // (optional but VERY useful)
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
const getAllCases = async (req, res) => {
    try {
        const cases = await caseModel.find()
            .populate("client", "username email")
            .populate("assignedTo", "username email role")
            .populate("createdBy", "username email")
            .populate("caseFiles.uploadedBy", "username email role")
            .populate("legalResources.uploadedBy", "username email role");

        res.status(200).json({
            message: "Cases fetched successfully",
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







const getCaseById = async (req, res) => {
    try {
        const singleCase = await caseModel.findById(req.params.id)
            .populate("client", "username email")
            .populate("assignedTo", "username email role")
            .populate("createdBy", "username email")
            .populate("caseFiles.uploadedBy", "username email role")
            .populate("legalResources.uploadedBy", "username email role");

        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }


        if (["intern", "associate"].includes(req.user.role)) {
            if (singleCase.assignedTo?._id.toString() !== req.user.id) {
                return res.status(403).json({
                    message: "Access denied — you can only view your assigned cases"
                });
            }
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



const deleteCase = async (req, res) => {
    try {
        const singleCase = await caseModel.findByIdAndDelete(req.params.id);

        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        res.status(200).json({
            message: "Case deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting case",
            error: error.message
        });
    }
};


const updateNextDate = async (req, res) => {
    try {
        const { caseId } = req.params;
        const { nextDate } = req.body;

        if (!nextDate) {
            return res.status(400).json({
                message: "nextDate is required"
            });
        }

        const updatedCase = await caseModel.findByIdAndUpdate(
            caseId,
            { nextDate },
            { new: true }
        );

        if (!updatedCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        res.status(200).json({
            message: "Next date updated successfully",
            nextDate: updatedCase.nextDate
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating next date",
            error: error.message
        });
    }
};



const getClientCases = async (req, res) => {
    try {
        const cases = await caseModel.find({ client: req.user.id })
            .populate("assignedTo", "username email role")
            .populate("createdBy", "username email");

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

const uploadLegalResource = async (req, res) => {
    try {
        const { caseId } = req.params;
        const { description } = req.body;

        //  Check file was sent
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF file"
            });
        }

        //  Find case
        const singleCase = await caseModel.findById(caseId);
        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Check case has assigned intern/associate
        if (!singleCase.assignedTo) {
            return res.status(400).json({
                message: "Please assign case to intern/associate first"
            });
        }

        //  Upload to ImageKit — same as uploadCaseFile
        const response = await imagekit.upload({
            file: req.file.buffer,
            fileName: req.file.originalname,
            folder: "/legal-resources"    // different folder from case files
        });

        //  Push to legalResources array
        singleCase.legalResources.push({
            fileName: req.file.originalname,
            filePath: response.url,       // ImageKit URL
            fileId: response.fileId,      //  useful for deleting later
            description: description || "",
            uploadedBy: req.user.id,
            uploadedAt: Date.now()
        });

        await singleCase.save();

        res.status(200).json({
            message: "Legal resource uploaded successfully",
            resource: {
                fileName: req.file.originalname,
                filePath: response.url,
                description: description || "",
                uploadedBy: req.user.id
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error uploading legal resource",
            error: error.message
        });
    }
};

//  Intern/Associate views legal resources of their assigned case
const getLegalResources = async (req, res) => {
    try {
        const { caseId } = req.params;

        //  Find case
        const singleCase = await caseModel.findById(caseId)
            .populate("legalResources.uploadedBy", "username email");

        if (!singleCase) {
            return res.status(404).json({
                message: "Case not found"
            });
        }

        //  Intern/Associate can only view resources of their assigned case
        if (["intern", "associate"].includes(req.user.role)) {
            if (singleCase.assignedTo?.toString() !== req.user.id) {
                return res.status(403).json({
                    message: "You can only view resources of your assigned cases"
                });
            }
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





export default { createCase, assignCase, uploadCaseFile, getAllCases, getCaseById, deleteCase, updateNextDate, getClientCases, uploadLegalResource, getLegalResources };