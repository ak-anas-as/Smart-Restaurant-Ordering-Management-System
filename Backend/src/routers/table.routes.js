import { Router } from "express";
import {
  addTable,
  getTableQR,
  verifyTable,
  listTables,
  toggleTable
} from "../controllers/table.controller.js";
import { verifyAccount } from "../middlewares/accountAuth.middleware.js";

const router = Router();

// Sirf admin
router.get("/", verifyAccount("admin"), listTables);
router.post("/add", verifyAccount("admin"), addTable);
router.patch("/:tableNumber/toggle", verifyAccount("admin"), toggleTable);
router.get("/qr/:tableNumber", verifyAccount("admin"), getTableQR);

router.get("/verify", verifyTable);

export default router;