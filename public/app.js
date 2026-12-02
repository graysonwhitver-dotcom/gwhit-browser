const defaults = [
{
name: "MDN Web Docs",
url: "https://developer.mozilla.org",
note: "Web development reference"
},
{
name: "GitHub",
url: "https://github.com",
note: "Code and repositories"
},
{
name: "CodePen",
url: "https://codepen.io",
note: "Build and test frontends"
},
{
name: "DuckDuckGo",
url: "https://duckduckgo.com",
note: "Web search"
}
];

const storageKey = "gwhit-browser-bookmarks";

const $ = id => document.getElementById(id);

function loadBookmarks() {
try {
return JSON.parse(localStorage.getItem(storageKey)) || defaults;
} catch {
return defaults;
}
}

function renderBookmarks() {
$("bookmarks").innerHTML = "";

loadBookmarks().forEach(item => {
const a = document.createElement("a");
a.className = "bookmark";
a.href = item.url;
a.target = "_blank";
a.rel = "noopener noreferrer";

const b = document.createElement("b");
b.textContent = item.name;

const small = document.createElement("small");
small.textContent = item.note || item.url;

a.append(b, small);
$("bookmarks").append(a);
});
}

$("searchForm").addEventListener("submit", event => {
event.preventDefault();

const raw = $("searchInput").value.trim();
if (!raw) return;

let destination;

try {
const candidate = new URL(
raw.includes("://") ? raw : `https://${raw}`
);

destination = candidate.hostname.includes(".")
? candidate.href
: `https://duckduckgo.com/?q=${encodeURIComponent(raw)}`;

} catch {
destination =
`https://duckduckgo.com/?q=${encodeURIComponent(raw)}`;
}

window.open(destination, "_blank", "noopener,noreferrer");
});

$("addBookmark").addEventListener("click", () => {
const name = prompt("Bookmark name?");
if (!name) return;

const rawUrl = prompt("Website URL?");
if (!rawUrl) return;

try {
const url = new URL(
rawUrl.includes("://") ? rawUrl : `https://${rawUrl}`
);

if (!["http:", "https:"].includes(url.protocol)) {
throw new Error();
}

const items = loadBookmarks();

items.push({
name: name.trim(),
url: url.href,
note: url.hostname
});

localStorage.setItem(storageKey, JSON.stringify(items));
renderBookmarks();

} catch {
alert("Please enter a valid website URL.");
}
});

$("previewForm").addEventListener("submit", async event => {
event.preventDefault();

$("previewOutput").textContent =
"Checking authorized test domain...";

try {
const url = $("previewUrl").value.trim();

const response = await fetch(
`/api/preview?url=${encodeURIComponent(url)}`
);

const data = await response.json();

$("previewOutput").textContent = response.ok
? `HTTP ${data.status}\nHTML received: ${data.html.length} characters.`
: data.error + (data.help ? `\n${data.help}` : "");

} catch {
$("previewOutput").textContent =
"Could not reach the local preview server.";
}
});

fetch("/api/status")
.then(response => response.json())
.then(data => {
$("statusText").textContent = "Server online";
document.querySelector(".pulse").style.background = "#55e6a5";
})
.catch(() => {
$("statusText").textContent = "Open through the local server";
});

renderBookmarks();