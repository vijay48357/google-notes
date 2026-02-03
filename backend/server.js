import express from "express";
import http from "http";
import { WebSocketServer } from "ws";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let notes = [];

wss.on("connection", (ws) => {
  console.log("Client connected 🔌");

  ws.send(
    JSON.stringify({
      type: "ALL_NOTES",
      payload: notes
    })
  );

  ws.on("message", (message) => {
    const data = JSON.parse(message);

    if (data.type === "ADD_NOTE") {
      notes.unshift(data.payload);
      broadcast({ type: "ADD_NOTE", payload: data.payload });
    }

    if (data.type === "UPDATE_NOTE") {
      notes = notes.map((n) =>
        n._id === data.payload._id ? data.payload : n
      );
      broadcast({ type: "UPDATE_NOTE", payload: data.payload });
    }

    if (data.type === "DELETE_NOTE") {
      notes = notes.filter((n) => n._id !== data.payload);
      broadcast({ type: "DELETE_NOTE", payload: data.payload });
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected ");
  });
});

function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

server.listen(8080, () => {
  console.log("WebSocket running on ws://localhost:8080");
});
