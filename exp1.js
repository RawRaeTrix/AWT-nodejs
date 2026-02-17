// Import modules
const http = require("http");
const url = require("url");
const fs = require("fs");
const path = require("path");
const EventEmitter = require("events");

// Create EventEmitter
const userEvents = new EventEmitter();

// Event counters
const eventCount = {
  "user-login": 0,
  "user-logout": 0,
  "user-purchase": 0,
  "profile-update": 0
};

// Logs array
const logs = [];

// Event listeners
userEvents.on("user-login", (user) => {
  eventCount["user-login"]++;
  logs.push(`LOGIN: ${user} logged in`);
});

userEvents.on("user-logout", (user) => {
  eventCount["user-logout"]++;
  logs.push(`LOGOUT: ${user} logged out`);
});

userEvents.on("user-purchase", (user, item) => {
  eventCount["user-purchase"]++;
  logs.push(`PURCHASE: ${user} bought ${item}`);
});

userEvents.on("profile-update", (user, field) => {
  eventCount["profile-update"]++;
  logs.push(`UPDATE: ${user} updated ${field}`);
});

// Create server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const { pathname, query } = parsedUrl;

  // Serve HTML
  if (pathname === "/" || pathname === "/index.html") {
    fs.readFile(path.join(__dirname, "index.html"), (err, data) => {
      if (err) {
        res.writeHead(500);
        return res.end("Error loading page");
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(data);
    });
  }

  // Login
  else if (pathname === "/login") {
    userEvents.emit("user-login", query.user);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "Login event triggered" }));
  }

  // Logout
  else if (pathname === "/logout") {
    userEvents.emit("user-logout", query.user);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "Logout event triggered" }));
  }

  // Purchase
  else if (pathname === "/purchase") {
    userEvents.emit("user-purchase", query.user, query.item);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "Purchase event triggered" }));
  }

  // Profile update
  else if (pathname === "/update") {
    userEvents.emit("profile-update", query.user, query.field);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "Profile update triggered" }));
  }

  // Data API
  else if (pathname === "/data") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ logs, eventCount }));
  }

  // Not found
  else {
    res.writeHead(404);
    return res.end("Route not found");
  }
});

// Start server
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
