const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
// send only the three page files (so server.js stays private)
app.get("/", (req, res) => res.sendFile(__dirname + "/index.html"));
app.get("/style.css", (req, res) => res.sendFile(__dirname + "/style.css"));
app.get("/app.js", (req, res) => res.sendFile(__dirname + "/app.js"));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server }); // WebSocket uses the same port

wss.on("connection", (ws) => {
  console.log("someone connected");

  ws.on("message", (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString()); // text -> object
    } catch (error) {
      return; // not JSON: ignore it, so the server does not crash
    }

    // accept only chat messages that have real text
    if (!msg || msg.type !== "chat" || typeof msg.text !== "string") return;
    if (msg.text.trim() === "") return;

    const outgoing = JSON.stringify({
      type: "chat",
      text: msg.text,
      at: Date.now(), // the time, added by the server
    });

    // broadcast: send to every connected client
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(outgoing);
      }
    });
  });

  ws.on("close", () => console.log("someone left"));
});

server.listen(3000, () => console.log("http://localhost:3000"));
