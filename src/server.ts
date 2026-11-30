import "dotenv/config";

import express from "express";
import cors from "cors";

import chatRoutes from "./routes/chat.routes.js";
import userRoutes from "./routes/user.routes.js";

import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

app.use(cors());

app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    message: "Chat Backend API is running",
  });
});

app.use("/chat", chatRoutes);

app.use("/user", userRoutes);

app.use(notFound);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
