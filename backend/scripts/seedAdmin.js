require("dotenv").config();

const connectDatabase = require("../src/config/db");
const User = require("../src/models/User");

async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, JWT_SECRET } = process.env;
  if (!JWT_SECRET || !ADMIN_EMAIL || !ADMIN_NAME || !ADMIN_PASSWORD) {
    throw new Error("JWT_SECRET, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  await connectDatabase();
  const existingAdmin = await User.findOne({
    email: ADMIN_EMAIL.trim().toLowerCase(),
    role: "admin",
  });
  if (existingAdmin) {
    throw new Error("An admin with this email already exists");
  }

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "admin",
  });
  console.log(`Admin created: ${ADMIN_EMAIL.trim().toLowerCase()}`);
}

seedAdmin()
  .catch((error) => {
    console.error("Failed to create admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  });
