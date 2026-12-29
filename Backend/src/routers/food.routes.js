import { Router } from "express";
import { getAllFoods, getFoodById } from "../controllers/food.controller.js";
import {
  createFood,
  editFood,
  toggleFood,
  removeFood
} from "../controllers/adminFood.controller.js";
import { verifyAccount } from "../middlewares/accountAuth.middleware.js";

const router = Router();

// Sabke liye khula (customer ka menu)
router.get("/", getAllFoods);
router.get("/:id", getFoodById);

// Sirf admin
router.post("/", verifyAccount("admin"), createFood);
router.put("/:id", verifyAccount("admin"), editFood);
router.patch("/:id/availability", verifyAccount("admin"), toggleFood);
router.delete("/:id", verifyAccount("admin"), removeFood);

export default router;