// Import EventEmitter and HTTP modules
const EventEmitter = require("events");
const http = require("http");
const fs = require("fs");
const path = require("path");

// Create an event emitter object
const userEvents = new EventEmitter();

// Object to track event counts
const eventCount = {
  "user-login": 0,
  "user-logout": 0,
  "user-purchase": 0,
  "profile-update": 0
};

// Array to store event logs
const logs = [];

// Event listeners
userEvents.on("user-login", (username) => {
  eventCount["user-login"]++;
  const logMessage = `LOGIN: ${username} logged in`;
  logs.push(logMessage);
  console.log(logMessage);
});

userEvents.on("user-logout", (username) => {
  eventCount["user-logout"]++;
  const logMessage = `LOGOUT: ${username} logged out`;
  logs.push(logMessage);
  console.log(logMessage);
});

userEvents.on("user-purchase", (username, item) => {
  eventCount["user-purchase"]++;
  const logMessage = `PURCHASE: ${username} bought ${item}`;
  logs.push(logMessage);
  console.log(logMessage);
});

userEvents.on("profile-update", (username, field) => {
  eventCount["profile-update"]++;
  const logMessage = `UPDATE: ${username} updated ${field}`;
  logs.push(logMessage);
  console.log(logMessage);
});

// Summary event
userEvents.on("summary", () => {
  console.log("\nEvent Summary:");
  for (let event in eventCount) {
    console.log(`${event} → ${eventCount[event]} times`);
  }
});

// Emit events multiple times
userEvents.emit("user-login", "Ayush");
userEvents.emit("user-purchase", "Ayush", "Laptop");
userEvents.emit("profile-update", "Ayush", "Email");
userEvents.emit("user-logout", "Ayush");

userEvents.emit("user-login", "Sagar");
userEvents.emit("user-purchase", "Sagar", "Phone");
userEvents.emit("user-logout", "Sagar");

// Trigger summary
userEvents.emit("summary");

// Create HTTP server
const server = http.createServer((req, res) => {
  if (req.url === "/data") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ logs, eventCount }));
  } else if (req.url === "/" || req.url === "/index.html") {
    fs.readFile(path.join(__dirname, "index.html"), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading page");
      } else {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(data);
      }
    });
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`\nServer running at http://localhost:${PORT}`);
});
