import { Router } from "express";
import {
  sendOtp,
  verifyOtp
} from "../controllers/customerAuth.controller.js";

const router = Router();

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

export default router;  