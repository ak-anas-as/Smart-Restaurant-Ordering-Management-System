import mongoose from "mongoose";
import { Account } from "../models/account.model.js";

const accounts = [
  {
    name: "Admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    role: "admin"
  },
  {
    name: "Kitchen",
    email: process.env.KITCHEN_EMAIL,
    password: process.env.KITCHEN_PASSWORD,
    role: "kitchen"
  }
];

const run = async () => {
  try {
    await mongoose.connect(`${process.env.MONGO_URI}`);

    for (const acc of accounts) {
      if (!acc.email || !acc.password) {
        console.log(`Skipped ${acc.role}: email or password missing`);
        continue;
      }

      if (acc.password.length < 8) {
        console.log(`Skipped ${acc.role}: password must be at least 8 characters`);
        continue;
      }

      const exists = await Account.findOne({ email: acc.email.toLowerCase() });

      if (exists) {
        console.log(`${acc.role} account already exists: ${acc.email}`);
        continue;
      }

      await Account.create(acc);
      console.log(`${acc.role} account created: ${acc.email}`);
    }
  } catch (error) {
    console.log("error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

run();