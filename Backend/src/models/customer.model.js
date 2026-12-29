import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true
    },
    name: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

export const Customer = mongoose.model("Customer", customerSchema);