import mongoose from "mongoose";
import crypto from "crypto";

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: true,
      unique: true
    },
    qrToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(8).toString("hex")
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export const Table = mongoose.model("Table", tableSchema);