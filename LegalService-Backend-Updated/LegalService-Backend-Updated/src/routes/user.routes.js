import userController from "../controllers/user.controller.js";
import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";


const router = express.Router();



router.post("/create", authMiddleware, authorize(["admin", "superadmin"]), userController.createUser);


router.get("/", authMiddleware, authorize(["admin", "superadmin"]), userController.getAllUsers);


router.get("/:id", authMiddleware, authorize(["admin", "superadmin"]), userController.getUserById);


router.delete("/:id", authMiddleware, authorize(["admin", "superadmin"]), userController.deleteUser);

export default router;