import express from "express";
import blogController from "../controllers/blog.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";

const router = express.Router();


router.get("/public", blogController.getAllBlogs);


router.post(
  "/create",
  authMiddleware,
  authorize(["admin"]),
  blogController.createBlog
);


router.get(
  "/all",
  authMiddleware,
  authorize(["admin", "intern", "associate", "client"]),
  blogController.getAllBlogs
);


router.get(
  "/:id",
  authMiddleware,
  authorize(["admin", "intern", "associate", "client"]),
  blogController.getBlogById
);


router.delete(
  "/:id",
  authMiddleware,
  authorize(["admin"]),
  blogController.deleteBlog
);

export default router;
