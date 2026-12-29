import { Router } from "express";
import { loginAccount } from "../controllers/accountAuth.controller.js";

const router = Router();

router.post("/login", loginAccount);

export default router;