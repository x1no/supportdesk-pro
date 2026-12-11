const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DB_FILE = path.join(ROOT, "data.json");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const sample = [
  {id:2048,customer:"Alex Morgan",email:"alex.morgan@northstar.io",subject:"Unable to reset account password",description:"The password reset email is not arriving. The customer checked spam and tried requesting a new link twice.",priority:"High",status:"Open",created:"Oct 21, 2026",updated:"12 min ago",notes:[{text:"Customer confirmed the email address is correct. Needs follow-up.",date:"Today · 9:42 AM"}]},
  {id:2047,customer:"Sofia Petrova",email:"sofia@brightlabs.co",subject:"Contacts not syncing with CRM",description:"Contacts from an external CRM integration are not appearing in the contact list.",priority:"Medium",status:"In Progress",created:"Oct 21, 2026",updated:"38 min ago",notes:[{text:"Asked customer to confirm integration permissions.",date:"Today · 9:18 AM"}]},
  {id:2046,customer:"Daniel Reed",email:"daniel@reedconsulting.com",subject:"Question about user permissions",description:"Customer needs help understanding the difference between standard and admin access.",priority:"Low",status:"Resolved",created:"Oct 20, 2026",updated:"1 hr ago",notes:[{text:"Shared the permissions guide. Customer confirmed the issue is resolved.",date:"Yesterday · 4:30 PM"}]},
  {id:2045,customer:"Maya Chen",email:"maya@orbitcommerce.com",subject:"Dashboard report shows incorrect totals",description:"The monthly revenue report does not match the customer's exported figures.",priority:"High",status:"In Progress",created:"Oct 20, 2026",updated:"2 hrs ago",notes:[]},
  {id:2044,customer:"James Wilson",email:"j.wilson@atlasgroup.com",subject:"How to add a new team member",description:"Customer is onboarding a new colleague and needs help with account access.",priority:"Low",status:"Resolved",created:"Oct 19, 2026",updated:"Yesterday",notes:[]},
  {id:2043,customer:"Elena Dimitrova",email:"elena@studioe.bg",subject:"Email campaign failed to send",description:"Campaign remained in draft status after the scheduled send time.",priority:"Medium",status:"Open",created:"Oct 19, 2026",updated:"Yesterday",notes:[]},
  {id:2042,customer:"Noah Bennett",email:"noah@bennett.dev",subject:"Unable to connect calendar",description:"Calendar integration displays an authorization error.",priority:"Medium",status:"Resolved",created:"Oct 18, 2026",updated:"2 days ago",notes:[]},
  {id:2041,customer:"Isabella Rossi",email:"isabella@rossi.design",subject:"Duplicate customer records",description:"Several customer records appear twice after a data import.",priority:"High",status:"Open",created:"Oct 18, 2026",updated:"2 days ago",notes:[]}
];

function readTickets() {
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(sample, null, 2));
  try {
    const value = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return Array.isArray(value) ? value : sample;
  } catch {
    return sample;
  }
}
function send(res, status, payload, headers = {}) {
  res.writeHead(status, {"Content-Type":"application/json; charset=utf-8", ...headers});
  res.end(JSON.stringify(payload));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/api/health" && req.method === "GET") {
    return send(res, 200, {status:"ok", service:"SupportDesk API"});
  }
  if (url.pathname === "/api/tickets" && req.method === "GET") {
    return send(res, 200, readTickets());
  }
  if (url.pathname === "/api/tickets" && req.method === "PUT") {
    try {
      const parsed = JSON.parse(await readBody(req));
      if (!Array.isArray(parsed) || parsed.length > 5000) {
        return send(res, 400, {error:"Expected an array of up to 5,000 tickets."});
      }
      const valid = parsed.every(ticket =>
        ticket && Number.isInteger(Number(ticket.id)) &&
        typeof ticket.customer === "string" &&
        typeof ticket.subject === "string" &&
        ["Low","Medium","High"].includes(ticket.priority) &&
        ["Open","In Progress","Resolved"].includes(ticket.status)
      );
      if (!valid) return send(res, 400, {error:"One or more tickets have invalid fields."});
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2));
      return send(res, 200, {saved:true, count:parsed.length});
    } catch (error) {
      return send(res, 400, {error:error.message === "Request body too large" ? error.message : "Invalid JSON payload."});
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, {error:"Method not allowed"});
  }

  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const safePath = path.normalize(path.join(ROOT, pathname));
  if (!safePath.startsWith(ROOT + path.sep) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    res.writeHead(404, {"Content-Type":"text/plain; charset=utf-8"});
    return res.end("Not found");
  }
  const type = MIME[path.extname(safePath)] || "application/octet-stream";
  res.writeHead(200, {"Content-Type":type, "X-Content-Type-Options":"nosniff"});
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(safePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`SupportDesk is running at http://localhost:${PORT}`);
});
