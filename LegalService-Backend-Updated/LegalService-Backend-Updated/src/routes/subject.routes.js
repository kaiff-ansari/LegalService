import express from "express";
import subjectController from "../controllers/subject.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";

const router = express.Router();

// Public: show subjects for a published course (no study material access)
router.get("/public/:courseId/subjects", subjectController.getPublicSubjectsByCourse);


router.post("/add",
    authMiddleware,
    authorize(["admin"]),
    subjectController.addSubject
);


router.get("/:courseId/subjects",
    authMiddleware,
    authorize(["admin", "student", "intern", "associate", "client"]),
    subjectController.getSubjectsByCourse
);


router.delete("/:id",
    authMiddleware,
    authorize(["admin"]),
    subjectController.deleteSubject
);

export default router;