import express from "express";
import courseController from "../controllers/course.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";

const router = express.Router();


// Public: show published courses (no study material access)
router.get("/public", courseController.getPublicCourses);

router.post("/add",
    authMiddleware,
    authorize(["admin"]),
    courseController.addCourse
);


router.patch("/:id",
    authMiddleware,
    authorize(["admin"]),
    courseController.updateCourse
);


router.patch("/:id/publish",
    authMiddleware,
    authorize(["admin"]),
    courseController.togglePublish
);


router.get("/admin/all",
    authMiddleware,
    authorize(["admin"]),
    courseController.getAllCoursesAdmin
);


router.get("/all",
    authMiddleware,
    authorize(["admin", "student", "intern", "associate", "client"]),
    courseController.getAllCourses
);


router.get("/:id",
    authMiddleware,
    authorize(["admin", "student", "intern", "associate", "client"]),
    courseController.getCourseById
);


router.delete("/:id",
    authMiddleware,
    authorize(["admin"]),
    courseController.deleteCourse
);

export default router;