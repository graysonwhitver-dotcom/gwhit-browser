import express from "express";
import { URL } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;

const allowedHosts = new Set(
(process.env.ALLOWED_HOSTS || "")
.split(",")
.map(host => host.trim().toLowerCase())
.filter(Boolean)
);

app.use(express.static("public"));
app.use(express.json());

app.get("/api/status", (req, res) => {
res.json({
name: "GWhit Browser",
status: "online",
allowlistConfigured: allowedHosts.size > 0
});
});

app.get("/api/preview", async (req, res) => {
if (allowedHosts.size === 0) {
return res.status(403).json({
error: "No test domains configured.",
help: "Configure ALLOWED_HOSTS for authorized domains."
});
}

let target;

try {
target = new URL(String(req.query.url || ""));
} catch {
return res.status(400).json({
error: "Invalid URL."
});
}

if (!["http:", "https:"].includes(target.protocol)) {
return res.status(400).json({
error: "Only HTTP and HTTPS are supported."
});
}

if (!allowedHosts.has(target.hostname.toLowerCase())) {
return res.status(403).json({
error: "Domain is not on the authorized test list."
});
}

if (target.username || target.password) {
return res.status(400).json({
error: "Credentials in URLs are not supported."
});
}

try {
const upstream = await fetch(target, {
redirect: "manual",
signal: AbortSignal.timeout(10000)
});

const contentType =
upstream.headers.get("content-type") || "";

if (!contentType.includes("text/html")) {
return res.status(415).json({
error: "Only HTML previews are supported."
});
}

const html = await upstream.text();

res.json({
status: upstream.status,
requestedUrl: target.href,
html: html.slice(0, 500000)
});

} catch {
res.status(502).json({
error: "The website could not be reached."
});
}
});

app.listen(PORT, () => {
console.log(
`GWhit Browser running at http://localhost:${PORT}`
);
});