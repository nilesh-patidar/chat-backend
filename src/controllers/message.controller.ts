import type { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import {
  firestore,
  FieldValue
} from "../config/firebase.js";

// Check whether user belongs to chat
async function isChatMember(
  chatId: number,
  userId: number
): Promise<boolean> {

  const member = await prisma.chatMember.findUnique({
    where: {
      chatId_userId: {
        chatId,
        userId
      }
    }
  });

  return Boolean(member);
}


// API 2: Send Message
export async function sendMessage(
  req: Request,
  res: Response
): Promise<void> {

  const chatId = Number(req.params.chatId);

  const { senderId, text } = req.body as {
    senderId?: number;
    text?: string;
  };

  if (
    !Number.isInteger(chatId) ||
    chatId <= 0 ||
    !Number.isInteger(senderId) ||
    Number(senderId) <= 0 ||
    typeof text !== "string" ||
    !text.trim()
  ) {
    res.status(400).json({
      message: "Valid chatId, senderId and text are required"
    });
    return;
  }

  const chat = await prisma.chat.findUnique({
    where: { id: chatId }
  });

  if (!chat) {
    res.status(404).json({
      message: "Chat not found"
    });
    return;
  }

  if (!(await isChatMember(chatId, Number(senderId)))) {
    res.status(403).json({
      message: "Sender is not a member of this chat"
    });
    return;
  }

  const messageRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .doc();

  await messageRef.set({
    messageId: messageRef.id,
    chatId,
    senderId: Number(senderId),
    text: text.trim(),
    timestamp: FieldValue.serverTimestamp(),
    readBy: [Number(senderId)]
  });

  await prisma.chat.update({
    where: { id: chatId },
    data: { updatedAt: new Date() }
  });

  res.status(201).json({
    message: "Message sent successfully",
    messageId: messageRef.id
  });
}


// API 3: Get Messages
export async function getMessages(
  req: Request,
  res: Response
): Promise<void> {

  const chatId = Number(req.params.chatId);

  const limit = req.query.limit === undefined
    ? 50
    : Number(req.query.limit);

  if (!Number.isInteger(chatId) || chatId <= 0) {
    res.status(400).json({
      message: "Invalid chatId"
    });
    return;
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    res.status(400).json({
      message: "Limit must be between 1 and 100"
    });
    return;
  }

  const chat = await prisma.chat.findUnique({
    where: { id: chatId }
  });

  if (!chat) {
    res.status(404).json({
      message: "Chat not found"
    });
    return;
  }

  const snapshot = await firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .orderBy("timestamp", "desc")
    .limit(limit)
    .get();

  const messages = snapshot.docs
    .map((doc: QueryDocumentSnapshot) => ({
      messageId: doc.id,
      ...doc.data()
    }))
    .reverse();

  res.status(200).json({
    chatId,
    count: messages.length,
    messages
  });
}


// API 4: Mark Message Read
export async function markMessageRead(
  req: Request,
  res: Response
): Promise<void> {

  const chatId = Number(req.params.chatId);
  const { messageId } = req.params;

  const { userId } = req.body as {
    userId?: number;
  };

  if (
    !Number.isInteger(chatId) ||
    chatId <= 0 ||
    !Number.isInteger(userId) ||
    Number(userId) <= 0
  ) {
    res.status(400).json({
      message: "Valid chatId and userId are required"
    });
    return;
  }

  if (!(await isChatMember(chatId, Number(userId)))) {
    res.status(403).json({
      message: "User is not a member of this chat"
    });
    return;
  }

  const messageRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .doc(messageId);

  const messageDoc = await messageRef.get();

  if (!messageDoc.exists) {
    res.status(404).json({
      message: "Message not found"
    });
    return;
  }

  await messageRef.update({
    readBy: FieldValue.arrayUnion(Number(userId))
  });

  res.status(200).json({
    message: "Read receipt updated",
    messageId,
    userId
  });
}


// API 5: Update Last Seen
export async function updateLastSeen(
  req: Request,
  res: Response
): Promise<void> {

  const chatId = Number(req.params.chatId);

  const { userId, messageId } = req.body as {
    userId?: number;
    messageId?: string;
  };

  if (
    !Number.isInteger(chatId) ||
    chatId <= 0 ||
    !Number.isInteger(userId) ||
    Number(userId) <= 0 ||
    typeof messageId !== "string" ||
    !messageId.trim()
  ) {
    res.status(400).json({
      message: "Valid chatId, userId and messageId are required"
    });
    return;
  }

  if (!(await isChatMember(chatId, Number(userId)))) {
    res.status(403).json({
      message: "User is not a member of this chat"
    });
    return;
  }

  const messageRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .doc(messageId);

  const messageDoc = await messageRef.get();

  if (!messageDoc.exists) {
    res.status(404).json({
      message: "Message not found"
    });
    return;
  }

  const lastSeenRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("lastSeen")
    .doc(String(userId));

  await lastSeenRef.set({
    userId: Number(userId),
    messageId,
    updatedAt: FieldValue.serverTimestamp()
  });

  res.status(200).json({
    message: "Last seen message updated",
    userId,
    messageId
  });
}
