const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3344;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".pdf": "application/pdf",
};

const server = http.createServer((req, res) => {
    // Handle CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    let url = req.url.split("?")[0];
    if (url === "/") url = "/index.html";

    // Handle contact form POST
    if (url === "/api/contact" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => { body += chunk; });
        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                console.log("\n[联系表单] 收到新消息:");
                console.log("  姓名:", data.name || "(未填写)");
                console.log("  邮箱:", data.email || "(未填写)");
                console.log("  留言:", data.message || "(未填写)");
                console.log("  ---");
                res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ success: true, message: "消息已收到，感谢你的联系！" }));
            } catch (e) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ success: false, message: "请求格式错误" }));
            }
        });
        return;
    }

    const filePath = path.join(PUBLIC_DIR, url);
    const ext = path.extname(filePath).toLowerCase();

    fs.readFile(filePath, (err, data) => {
        if (err) {
            // SPA fallback: serve index.html for unknown routes
            if (err.code === "ENOENT" && !ext) {
                fs.readFile(path.join(PUBLIC_DIR, "index.html"), (err2, data2) => {
                    if (err2) {
                        res.writeHead(500);
                        res.end("500 Internal Server Error");
                        return;
                    }
                    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
                    res.end(data2);
                });
                return;
            }
            if (err.code === "ENOENT") {
                res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
                res.end("404 Not Found");
                return;
            }
            res.writeHead(500);
            res.end("500 Internal Server Error");
            return;
        }
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(data);
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log("\n  ╔══════════════════════════════════════╗");
    console.log("  ║   郑毅 · 个人作品集网站              ║");
    console.log("  ║                                      ║");
    console.log("  ║   Local:    http://localhost:" + PORT + "     ║");
    console.log("  ║   Network:  http://0.0.0.0:" + PORT + "        ║");
    console.log("  ╚══════════════════════════════════════╝\n");
});
