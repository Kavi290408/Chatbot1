// pick the parts of the page we need
const statusText = document.getElementById("status");
const messages = document.getElementById("messages");
const form = document.getElementById("form");
const input = document.getElementById("input");

// open the connection to the server
const socket = new WebSocket(`ws://${location.host}`);

socket.onopen = () => {
  statusText.textContent = "Connected";
};

socket.onclose = () => {
  statusText.textContent = "Disconnected";
};

// runs every time the server sends us a message
socket.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  const time = new Date(msg.at).toLocaleTimeString();

  const item = document.createElement("li");
  item.textContent = `[${time}] ${msg.text}`; // textContent is safe from HTML
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight; // scroll to the newest
};

// runs when we press Send or Enter
form.onsubmit = (event) => {
  event.preventDefault(); // stop the page from reloading

  const text = input.value.trim();
  if (text === "" || socket.readyState !== WebSocket.OPEN) return;

  socket.send(JSON.stringify({ type: "chat", text: text }));
  input.value = ""; // clear the box
};
