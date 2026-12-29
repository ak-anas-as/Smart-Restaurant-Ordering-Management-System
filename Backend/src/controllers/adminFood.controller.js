import mongoose from "mongoose";
import { Food } from "../models/food.model.js";

// Body se saaf-suthri fields nikalta hai
const readFields = (body) => {
  const name = String(body.name ?? "").trim();

  return {
    name,
    description: String(body.description ?? "").trim() || name,
    price: Number(body.price),
    image: String(body.image ?? "").trim(),
    category: String(body.category ?? "").trim(),
    isAvailable: body.isAvailable !== false
  };
};

const isValid = (f) =>
  f.name && f.category && Number.isFinite(f.price) && f.price > 0;

export const createFood = async (req, res) => {
  try {
    const data = readFields(req.body);

    if (!isValid(data)) {
      return res.status(400).json({
        success: false,
        message: "Name, category and a valid price are required"
      });
    }

    const food = await Food.create(data);

    return res.status(201).json({ success: true, food });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const editFood = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid food id" });
    }

    const data = readFields(req.body);

    if (!isValid(data)) {
      return res.status(400).json({
        success: false,
        message: "Name, category and a valid price are required"
      });
    }

    const food = await Food.findByIdAndUpdate(id, data, { new: true });

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    return res.status(200).json({ success: true, food });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleFood = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid food id" });
    }

    const food = await Food.findById(id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    food.isAvailable = !food.isAvailable;
    await food.save();

    return res.status(200).json({ success: true, food });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const removeFood = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid food id" });
    }

    const food = await Food.findByIdAndDelete(id);

    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    return res.status(200).json({ success: true, message: "Food deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};