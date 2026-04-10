import express from "express";
import { getAllLogs } from "../controllers/log.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";

const router = express.Router();

router.get("/", authMiddleware, authorize(["admin"]), getAllLogs);

export default router;