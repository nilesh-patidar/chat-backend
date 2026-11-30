
import { Router } from "express";

import {
  createOrGetChat
} from "../controllers/chat.controller.js";

import {
  sendMessage,
  getMessages,
  markMessageRead,
  updateLastSeen
} from "../controllers/message.controller.js";

const router = Router();

router.post("/create", createOrGetChat);

router.post("/:chatId/message/send", sendMessage);

router.get("/:chatId/messages", getMessages);

router.post(
  "/:chatId/message/:messageId/read",
  markMessageRead
);

router.post("/:chatId/lastseen", updateLastSeen);

export default router;
