import serviceController from "../controllers/service.controller.js";
import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.midlleware.js";


const router = express.Router();

router.post("/service/requests", authMiddleware, authorize(["client"]), serviceController.createServiceRequest);
router.get("/service/requests", authMiddleware, authorize(["admin"]), serviceController.getAllServiceRequests);
router.get("/service/myrequests", authMiddleware, authorize(["client"]), serviceController.getMyRequests);
router.patch("/service/requests/:id/accept", authMiddleware, authorize(["admin", "associate"]), serviceController.acceptServiceRequest);
router.patch("/service/requests/:id/reject", authMiddleware, authorize(["admin", "associate"]), serviceController.rejectServiceRequest);


export default router;