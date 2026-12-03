// Writes the newest Market Pulse and Market Desk numbers into the page HTML itself,
// so Google and AI readers that do not run JavaScript see today's data, not the
// numbers from the day the page was built. Runs the same pulse.js and home-desk.js
// visitors run, against the checked data files, then saves the result.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const root = path.join(__dirname, "..");
const pages = ["pillar/index.html"];
const scripts = ["pulse.js", "home-desk.js"];
(async () => {
  for (const page of pages) {
    const file = path.join(root, page), before = fs.readFileSync(file, "utf8");
    const dom = new JSDOM(before, { runScripts: "outside-only", url: "https://themultifamilydesk.com/" + page.replace("index.html", "") });
    const w = dom.window, pending = [];
    w.fetch = (u) => { const p = Promise.resolve({ json: () => JSON.parse(fs.readFileSync(path.join(root, u.split("?")[0]), "utf8")) }); pending.push(p); return p; };
    for (const s of scripts) w.eval(fs.readFileSync(path.join(root, s), "utf8"));
    for (let i = 0; i < 5; i++) { await Promise.all(pending); await new Promise((r) => setTimeout(r, 50)); }
    const after = dom.serialize();
    if (after.length < before.length * 0.8) { console.log(page + ": result too short, kept the old page"); continue; }
    if (after !== before) { fs.writeFileSync(file, after); console.log(page + ": baked"); } else console.log(page + ": unchanged");
  }
})().catch((e) => { console.log("bake failed: " + e.message); });
