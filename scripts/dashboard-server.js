#!/usr/bin/env node
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const root = path.resolve(__dirname, "..");
const mapPath = path.join(root, "data", "resume-map.json");
const dashboardPath = path.join(root, "web", "dashboard.html");
const port = Number(process.env.PORT || 4173);

function readMap() {
  return JSON.parse(fs.readFileSync(mapPath, "utf8"));
}

function writeMap(data) {
  fs.writeFileSync(mapPath, `${JSON.stringify(data, null, 2)}\n`);
}

function send(res, status, body, type = "application/json") {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function resolveWorkspacePath(relativePath) {
  const absolute = path.resolve(root, relativePath || "");
  if (!absolute.startsWith(`${root}${path.sep}`) && absolute !== root) {
    throw new Error("Path escapes workspace");
  }
  return absolute;
}

function revealInFinder(targetPath) {
  const absolute = resolveWorkspacePath(targetPath);
  if (!fs.existsSync(absolute)) {
    throw new Error(`File does not exist: ${targetPath}`);
  }
  const child = spawn("open", ["-R", absolute], {
    detached: true,
    stdio: "ignore"
  });
  child.unref();
}

function openFile(targetPath) {
  const absolute = resolveWorkspacePath(targetPath);
  if (!fs.existsSync(absolute)) {
    throw new Error(`File does not exist: ${targetPath}`);
  }
  const child = spawn("open", [absolute], {
    detached: true,
    stdio: "ignore"
  });
  child.unref();
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/") {
      send(res, 200, fs.readFileSync(dashboardPath, "utf8"), "text/html; charset=utf-8");
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/applications") {
      send(res, 200, JSON.stringify(readMap()));
      return;
    }

    if (req.method === "GET" && url.pathname === "/file") {
      const relative = url.searchParams.get("path");
      const absolute = resolveWorkspacePath(relative);
      if (!fs.existsSync(absolute)) {
        send(res, 404, "Not found", "text/plain");
        return;
      }
      const ext = path.extname(absolute).toLowerCase();
      const type = ext === ".pdf" ? "application/pdf" : "text/plain; charset=utf-8";
      send(res, 200, fs.readFileSync(absolute), type);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/reveal") {
      const payload = JSON.parse(await readBody(req));
      revealInFinder(payload.path);
      send(res, 200, JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/open") {
      const payload = JSON.parse(await readBody(req));
      openFile(payload.path);
      send(res, 200, JSON.stringify({ ok: true }));
      return;
    }

    const updateMatch = url.pathname.match(/^\/api\/applications\/([^/]+)$/);
    if (req.method === "POST" && updateMatch) {
      const slug = decodeURIComponent(updateMatch[1]);
      const payload = JSON.parse(await readBody(req));
      const data = readMap();
      const entry = data.entries.find(item => item.slug === slug);
      if (!entry) {
        send(res, 404, JSON.stringify({ error: "Application not found" }));
        return;
      }

      entry.status = String(payload.status || entry.status || "tracked");
      entry.applicationUrl = String(payload.applicationUrl || "");
      entry.companyCareersUrl = String(payload.companyCareersUrl || "");
      entry.followUpLinks = Array.isArray(payload.followUpLinks)
        ? payload.followUpLinks.map(String).filter(Boolean)
        : [];
      entry.notes = Array.isArray(payload.notes)
        ? payload.notes.map(String).filter(Boolean)
        : [];
      entry.updatedAt = new Date().toISOString();

      writeMap(data);
      send(res, 200, JSON.stringify({ ok: true, entry }));
      return;
    }

    send(res, 404, "Not found", "text/plain");
  } catch (error) {
    send(res, 500, JSON.stringify({ error: error.message }));
  }
});

server.listen(port, () => {
  console.log(`Resume dashboard running at http://localhost:${port}`);
});
