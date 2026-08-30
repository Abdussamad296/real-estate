const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

require("dotenv").config();

const connectDB = require("./config/db");
const port = process.env.PORT || 5000;

const authRoute = require("./routes/auth.routes");
const userRoute = require("./routes/user.routes");
const agentRouter = require("./routes/agent.routes");
const propertyRoute = require("./routes/property.routes");
const savedProperties = require("./routes/saved.property.routes");
const enquiryRouter = require("./routes/enquiry.routes");
const visitRouter = require("./routes/visit.routes");
const conversationRouter = require("./routes/conversation.routes");
const notificationRouter = require("./routes/notification.routes");
const adminRouter = require("./routes/admin.routes");

const socketAuthMiddleware = require("./middleware/socketAuth.middleware");
const Conversation = require("./models/conversation.model");
const Message = require("./models/message.model");

io.use(socketAuthMiddleware);
io.on("connection", (socket) => {

  const userId = socket.user.userId;
  socket.conversations = new Set();
  console.log(
    "Authenticated user connected:",
    userId
  );

  // JOIN CONVERSATION
  socket.on("join_conversation", async (data) => {

    try {
      const { conversationId } = data;
      const conversation =
        await Conversation.findById(conversationId);

      if (!conversation) {
        return socket.emit("join_error", {
          message: "Conversation not found",
        });
      }

      const isParticipant =
        conversation.user.toString() === userId ||
        conversation.agent.toString() === userId;

      if (!isParticipant) {
        return socket.emit("join_error", {
          message:
            "You are not a participant of this conversation",
        });
      }

      const roomId =
        `conversation:${conversationId}`;
      socket.join(roomId);
      socket.conversations.add(conversationId);
      socket.emit("conversation_joined", {
        conversationId,
        roomId,
      });
      socket.to(roomId).emit("user_online", {
        userId,
      });

      console.log(
        `${userId} joined ${roomId}`
      );
    } catch (error) {
      console.error(error);
      socket.emit("join_error", {
        message: "Unable to join conversation",
      });
    }
  });

  // SEND MESSAGE
  socket.on("send_message", async (data) => {
    try {
      const { conversationId, message } = data;
      const senderId = userId;

      if (!conversationId || !message?.trim()) {
        return socket.emit("message_error", {
          message:
            "Conversation ID and message are required",
        });
      }

      const conversation =
        await Conversation.findById(conversationId);

      if (!conversation) {
        return socket.emit("message_error", {
          message: "Conversation not found",
        });
      }

      const isParticipant =
        conversation.user.toString() === senderId ||
        conversation.agent.toString() === senderId;

      if (!isParticipant) {
        return socket.emit("message_error", {
          message:
            "You are not a participant of this conversation",
        });
      }

      const newMessage =
        await Message.create({
          conversation: conversationId,
          sender: senderId,
          message: message.trim(),
        });
      const roomId =
        `conversation:${conversationId}`;
      io.to(roomId).emit(
        "new_message",
        newMessage
      );
    } catch (error) {
      console.error(error);
      socket.emit("message_error", {
        message: "Unable to send message",
      });

    }

  });


  // TYPING
  socket.on("typing", async (data) => {

    try {

      const { conversationId } = data;

      if (!conversationId) {
        return socket.emit("typing_error", {
          message:
            "Conversation ID is required",
        });
      }

      const conversation =
        await Conversation.findById(conversationId);

      if (!conversation) {

        return socket.emit("typing_error", {
          message:
            "Conversation not found",
        });
      }

      const isParticipant =
        conversation.user.toString() === userId ||
        conversation.agent.toString() === userId;


      if (!isParticipant) {

        return socket.emit("typing_error", {
          message:
            "You are not a participant of this conversation",
        });

      }


      const roomId =
        `conversation:${conversationId}`;


      socket.to(roomId).emit(
        "user_typing",
        {
          userId,
        }
      );


    } catch (error) {

      console.error(error);

      socket.emit("typing_error", {
        message:
          "Unable to process typing event",
      });

    }

  });


  // STOP TYPING
  socket.on("stop_typing", (data) => {

    try {

      const { conversationId } = data;


      if (!conversationId) {

        return socket.emit("typing_error", {
          message:
            "Conversation ID is required",
        });

      }


      const roomId =
        `conversation:${conversationId}`;


      socket.to(roomId).emit(
        "user_stop_typing",
        {
          userId,
        }
      );

    } catch (error) {

      console.error(error);

      socket.emit("typing_error", {
        message:
          "Unable to process stop typing event",
      });

    }

  });


  // DISCONNECT / OFFLINE
  socket.on("disconnect", () => {

    console.log(
      "User disconnected:",
      userId
    );

    socket.conversations.forEach(
      (conversationId) => {

        const roomId =
          `conversation:${conversationId}`;


        socket.to(roomId).emit(
          "user_offline",
          {
            userId,
          }
        );

      }
    );

  });

});

app.use(express.json());
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use("/api/users", userRoute);
app.use("/api/auth", authRoute);
app.use("/api/agents", agentRouter);
app.use("/api/property", propertyRoute);
app.use("/api/savedproperty", savedProperties);
app.use("/api/enquery", enquiryRouter);
app.use("/api/visits", visitRouter);
app.use("/api/conversations", conversationRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/admin", adminRouter);

connectDB();

app.get("/", (req, res) => {
  res.send({
    success: true,
    message: "Real Estate API is running",
  });
});

server.listen(port, () => {
  console.log(`server is running at ${port}`);
});
