# Chat Backend API

A backend application for one-to-one chat functionality, built using Node.js, TypeScript, MySQL, Prisma ORM, and Firebase Firestore.

The application stores users and chat information in MySQL, while messages, read receipts, and last-seen information are managed using Firebase Firestore.

## Tech Stack

- Node.js
- TypeScript
- Express.js
- MySQL
- Prisma ORM
- Firebase Admin SDK
- Cloud Firestore

## Project Structure

```text
chat-backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── firebase.ts
│   │   └── prisma.ts
│   ├── controllers/
│   │   ├── chat.controller.ts
│   │   └── message.controller.ts
│   ├── middleware/
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── chat.routes.ts
│   │   └── user.routes.ts
│   └── server.ts
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Features

- Create or retrieve one-to-one chats.
- Send messages between users.
- Retrieve messages in chronological order.
- Manage message read receipts.
- Track the last-seen message for each user.
- Retrieve all chats associated with a user.
- Validate users, chats, and messages.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/nilesh-patidar/chat-backend.git
cd chat-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MySQL

Create a MySQL database:

```sql
CREATE DATABASE chat_backend;
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="mysql://YOUR_USERNAME:YOUR_PASSWORD@localhost:3306/chat_backend"
FIREBASE_SERVICE_ACCOUNT_PATH="./serviceAccountKey.json"
```

Replace the MySQL username and password with your own database credentials.

### 5. Configure Firebase

1. Create a Firebase project.
2. Enable the Cloud Firestore API.
3. Create a Firestore database.
4. Generate a Firebase Admin SDK service account key.
5. Download the JSON key and place it in the project root.
6. Rename it to `serviceAccountKey.json`.

**Important:** Never upload `.env` or `serviceAccountKey.json` to GitHub.

### 6. Run Prisma migrations

```bash
npx prisma generate
npx prisma migrate dev
```

### 7. Start the development server

```bash
npm run dev
```

The server will run at:

```text
http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/chat/create` | Create or retrieve a chat |
| POST | `/chat/:chatId/message/send` | Send a message |
| GET | `/chat/:chatId/messages?limit=50` | Retrieve chat messages |
| POST | `/chat/:chatId/message/:messageId/read` | Mark a message as read |
| POST | `/chat/:chatId/lastseen` | Update user's last-seen message |
| GET | `/user/:userId/chats` | Retrieve user's chats |

## Sample API Requests

### Create Chat

`POST /chat/create`

```json
{
  "userAId": 1,
  "userBId": 2
}
```

### Send Message

`POST /chat/1/message/send`

```json
{
  "senderId": 1,
  "text": "Hello! How are you?"
}
```

### Mark Message as Read

`POST /chat/1/message/MESSAGE_ID/read`

```json
{
  "userId": 2
}
```

### Update Last Seen

`POST /chat/1/lastseen`

```json
{
  "userId": 2,
  "messageId": "MESSAGE_ID"
}
```

## Database Design

### MySQL

- **User:** Stores user information.
- **Chat:** Stores one-to-one chat information.
- **ChatMember:** Maintains the relationship between users and chats.

### Firebase Firestore

- **Messages:** Stores message content, sender ID, timestamps, and read receipts.
- **Last Seen:** Stores the last-seen message information for each user.

## Testing

All six required API endpoints were tested using Postman.

TypeScript compilation was also verified using:

```bash
npx tsc --noEmit
```

## Author

**Nilesh Patidar**

GitHub: https://github.com/nilesh-patidar

