
import { Request, Response } from "express";
import { prisma } from "../config/prisma.js";

export async function createOrGetChat(
  req: Request,
  res: Response
): Promise<void> {

  const { userAId, userBId } = req.body as {
    userAId?: number;
    userBId?: number;
  };

  if (
    !Number.isInteger(userAId) ||
    !Number.isInteger(userBId) ||
    Number(userAId) <= 0 ||
    Number(userBId) <= 0
  ) {
    res.status(400).json({
      message: "Valid userAId and userBId are required"
    });
    return;
  }

  if (userAId === userBId) {
    res.status(400).json({
      message: "A user cannot chat with themselves"
    });
    return;
  }

  // Sort IDs to avoid duplicate chats
  const ids: number[] = [Number(userAId), Number(userBId)].sort(
  (a: number, b: number) => a - b
);

  const users = await prisma.user.findMany({
    where: {
      id: { in: ids }
    }
  });

  if (users.length !== 2) {
    res.status(404).json({
      message: "One or both users do not exist"
    });
    return;
  }

  // Check whether chat already exists
  const existingChat = await prisma.chat.findUnique({
    where: {
      userAId_userBId: {
        userAId: ids[0],
        userBId: ids[1]
      }
    }
  });

  if (existingChat) {
    res.status(200).json({
      message: "Chat already exists",
      chatId: existingChat.id
    });
    return;
  }

  // Create new chat
  const chat = await prisma.chat.create({
    data: {
      userAId: ids[0],
      userBId: ids[1],

      members: {
        create: [
          { userId: ids[0] },
          { userId: ids[1] }
        ]
      }
    }
  });

  res.status(201).json({
    message: "Chat created successfully",
    chatId: chat.id
  });
}


export async function listUserChats(
  req: Request,
  res: Response
): Promise<void> {

  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({
      message: "Invalid userId"
    });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    res.status(404).json({
      message: "User not found"
    });
    return;
  }

  const chats = await prisma.chat.findMany({
    where: {
      OR: [
        { userAId: userId },
        { userBId: userId }
      ]
    },
    select: {
      id: true,
      userAId: true,
      userBId: true,
      createdAt: true,
      updatedAt: true
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  res.status(200).json({
    userId,
    chats
  });
}
