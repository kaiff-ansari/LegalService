import express from "express";
import caseController from "../controllers/case.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";
import upload from "../middleware/multer.middleware.js"; 


const router = express.Router();

router.post("/create", authMiddleware, authorize("admin"), caseController.createCase);


router.patch("/:caseId/assign",
    authMiddleware,
    authorize("admin"),
    caseController.assignCase
);


router.patch("/:caseId/upload-file",
    authMiddleware,
    authorize(["admin", "intern", "associate"]),
    upload.single("caseFile"),
    caseController.uploadCaseFile
);


router.post("/:caseId/legal-resources",
    authMiddleware,
    authorize("admin"),
    upload.single("legalResource"),
    caseController.uploadLegalResource
);


router.get("/:caseId/legal-resources",
    authMiddleware,
    authorize(["admin", "intern", "associate"]),
    caseController.getLegalResources
);


router.patch("/:caseId/next-date",
    authMiddleware,
    authorize(["admin",]),
    caseController.updateNextDate
);


router.get("/all",
    authMiddleware,
    authorize("admin"),
    caseController.getAllCases
);



router.get("/client-cases",
    authMiddleware,
    authorize("client"),
    caseController.getClientCases
);

router.get("/:id",
    authMiddleware,
    authorize(["admin","intern", "associate"]),
    caseController.getCaseById
);



router.delete("/:id",
    authMiddleware,
    authorize("admin"),
    caseController.deleteCase
);


export default router;