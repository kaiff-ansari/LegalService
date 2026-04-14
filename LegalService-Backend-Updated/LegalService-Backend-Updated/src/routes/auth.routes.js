import authController from "../controllers/auth.controller.js";
import express from "express";
import upload from "../middleware/multer.middleware.js";

const router = express.Router();

router.post("/register", upload.single("aadharImage"), authController.register);
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

export default router;