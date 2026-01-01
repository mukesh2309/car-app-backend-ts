import { Server, Socket } from "socket.io";
import { Server as HttpServer } from 'http';

interface MessageData {
  name: string;
  // Add other message properties here if needed
}

export const initSocketServer = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*", // Consider restricting this in production
    },
  });

  io.on("connection", (socket: Socket) => {
    console.log("User connected:", socket.id);

    // Example of a typed event handler
    socket.on("sendMessage", (data: MessageData) => {
      console.log("Message received from client:", data);
      // Broadcast the message to all connected clients
      io.emit("message", data.name);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};
