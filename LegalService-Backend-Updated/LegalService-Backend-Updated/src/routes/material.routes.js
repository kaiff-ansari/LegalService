import express from "express";
import materialController from "../controllers/material.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";
import upload from "../middleware/multer.middleware.js";

const router = express.Router();


router.post("/upload",
    authMiddleware,
    authorize(["admin"]),
    upload.single("file"),
    materialController.uploadMaterial
);


router.get("/subject/:subjectId",
    authMiddleware,
    authorize(["admin", "student", "intern", "associate", "client"]),
    materialController.getMaterialsBySubject
);


router.get("/course/:courseId",
    authMiddleware,
    authorize(["admin", "student", "intern", "associate", "client"]),
    materialController.getMaterialsByCourse
);


router.delete("/:id",
    authMiddleware,
    authorize(["admin"]),
    materialController.deleteMaterial
);

export default router;