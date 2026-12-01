import { createServer } from "node:http";
import handler from "./api/analyze.js";

const server = createServer(async (req, res) => {
  if (req.url !== "/api/analyze") {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Not found." }));
  }

  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Method not allowed." }));
  }

  try {
    let body = "";

    for await (const chunk of req) {
      body += chunk;

      if (body.length > 150000) {
        res.writeHead(413, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Request is too large." }));
      }
    }

    req.body = JSON.parse(body || "{}");

    res.status = function (code) {
      res.writeHead(code, { "Content-Type": "application/json" });
      return res;
    };

    res.json = function (data) {
      res.end(JSON.stringify(data));
    };

    await handler(req, res);
  } catch (error) {
    if (!res.headersSent) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON request." }));
    }
  }
});

server.listen(3001, "127.0.0.1", () => {
  console.log("Careerly AI API running at http://127.0.0.1:3001");
});
