import { Router } from "express";
import { getDashboard } from "../controllers/dashboard.controller.js";
import { verifyAccount } from "../middlewares/accountAuth.middleware.js";

const router = Router();

router.get("/", verifyAccount("admin"), getDashboard);

export default router;