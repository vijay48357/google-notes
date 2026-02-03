import { WebSocketServer } from "ws";

export const startWebSocket = (server) => {
  const wss = new WebSocketServer({ server });

  let notes = [];

  wss.on("connection", (ws) => {
    console.log(" WebSocket client connected");

    ws.send(
      JSON.stringify({
        type: "ALL_NOTES",
        payload: notes
      })
    );

    ws.on("message", (msg) => {
      const data = JSON.parse(msg.toString());

      if (data.type === "ADD_NOTE") {
        notes.unshift(data.payload);
      }

      if (data.type === "UPDATE_NOTE") {
        notes = notes.map((n) =>
          n._id === data.payload._id
            ? data.payload
            : n
        );
      }

      wss.clients.forEach((client) => {
        if (client.readyState === 1) {
          client.send(
            JSON.stringify({
              type: "ALL_NOTES",
              payload: notes
            })
          );
        }
      });
    });
  });

  console.log(" WebSocket ready success");
};
