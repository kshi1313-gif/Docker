const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || "/data";
const PUBLIC_DIR = path.join(__dirname, "public");
const SCORE_FILE = path.join(DATA_DIR, "scores.json");

function ensureScoreFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(SCORE_FILE)) {
    fs.writeFileSync(SCORE_FILE, JSON.stringify([], null, 2));
  }
}

function readScores() {
  ensureScoreFile();

  try {
    const data = fs.readFileSync(SCORE_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeScores(scores) {
  ensureScoreFile();
  fs.writeFileSync(SCORE_FILE, JSON.stringify(scores, null, 2));
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(data));
}

function getContentType(filePath) {
  const ext = path.extname(filePath);

  switch (ext) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    default:
      return "text/plain; charset=utf-8";
  }
}

function serveStaticFile(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : req.url;
  const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  res.writeHead(200, {
    "Content-Type": getContentType(filePath),
  });

  fs.createReadStream(filePath).pipe(res);
}

function handleScoreSave(req, res) {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk;

    if (body.length > 10000) {
      req.destroy();
    }
  });

  req.on("end", () => {
    try {
      const input = JSON.parse(body || "{}");

      const name = String(input.name || "Player").slice(0, 20);
      const score = Number(input.score || 0);

      if (!Number.isFinite(score) || score < 0) {
        sendJson(res, 400, { message: "Invalid score" });
        return;
      }

      const scores = readScores();

      scores.push({
        name,
        score,
        createdAt: new Date().toISOString(),
      });

      scores.sort((a, b) => b.score - a.score);

      const topScores = scores.slice(0, 10);
      writeScores(topScores);

      sendJson(res, 201, {
        message: "Score saved",
        scores: topScores,
      });
    } catch {
      sendJson(res, 400, { message: "Invalid JSON" });
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/scores") {
    sendJson(res, 200, readScores());
    return;
  }

  if (req.method === "POST" && req.url === "/api/scores") {
    handleScoreSave(req, res);
    return;
  }

  if (req.method === "GET") {
    serveStaticFile(req, res);
    return;
  }

  sendJson(res, 405, { message: "Method Not Allowed" });
});

server.listen(PORT, () => {
  ensureScoreFile();
  console.log(`Game server running on port ${PORT}`);
});