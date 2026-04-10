import express from "express";
import internController from "../controllers/intern.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";
import upload from "../middleware/multer.middleware.js";

const router = express.Router();


router.get("/my-cases",
    authMiddleware,
    authorize(["intern", "associate"]),
    internController.getMyCases
);


router.get("/:caseId/legal-resources",
    authMiddleware,
    authorize(["intern", "associate"]),
    internController.getLegalResources
);


router.get("/:id",
    authMiddleware,
    authorize(["intern", "associate"]),
    internController.getMyCaseById
);


router.patch("/:caseId/upload-file",
    authMiddleware,
    authorize(["intern", "associate"]),
    upload.single("caseFile"),
    internController.uploadCaseFile
);


router.patch("/:caseId/stage",
    authMiddleware,
    authorize(["intern", "associate"]),
    internController.updateCaseStage
);

export default router;