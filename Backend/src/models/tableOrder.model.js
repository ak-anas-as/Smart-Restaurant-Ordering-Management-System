import mongoose from "mongoose";

const tableOrderSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },
    items: [
      {
        foodId: mongoose.Schema.Types.ObjectId,
        name: String,
        price: Number,
        quantity: Number
      }
    ],
    subtotal: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["Placed", "Preparing", "Ready", "Served"],
      default: "Placed"
    },
    paymentMethod: {
      type: String,
      enum: ["counter", "online"],
      default: "counter"
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending"
    },
    paidAt: {
      type: Date
    },
  },
  { timestamps: true }
);

export const TableOrder = mongoose.model("TableOrder", tableOrderSchema);