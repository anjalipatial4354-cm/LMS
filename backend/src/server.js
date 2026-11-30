require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/db");

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  await connectDatabase();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`LMS API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start LMS API:", error.message);
  process.exitCode = 1;
});
