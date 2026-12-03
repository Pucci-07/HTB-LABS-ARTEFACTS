const fs = require('fs');
const { JSDOM } = require('jsdom');

// Usage: node deobfuscate.js <chemin_vers_fichier.js> [chemin_sortie.html]
const inputPath = process.argv[2];
const outputPath = process.argv[3] || 'rendered.html';

if (!inputPath) {
  console.error("Usage: node deobfuscate.js <fichier.js> [sortie.html]");
  process.exit(1);
}

const src = fs.readFileSync(inputPath, 'utf8');

const dom = new JSDOM(`<!DOCTYPE html><html><body><div id="app"></div></body></html>`, {
  url: "https://target.example/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
});

const { window } = dom;

// Stub IntersectionObserver since jsdom doesn't have it
window.IntersectionObserver = class {
  constructor(cb) { this.cb = cb; }
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Capture any eval'd further code / errors
window.onerror = (msg, src2, line, col, err) => {
  console.error("WINDOW ERROR:", msg, line, col, err && err.stack);
};

try {
  dom.window.eval(src);
} catch (e) {
  console.error("EXEC ERROR:", e.stack);
}

// Give any DOMContentLoaded-deferred code a chance
setTimeout(() => {
  console.log("=== document.title ===");
  console.log(window.document.title);
  console.log("=== #app innerHTML ===");
  console.log(window.document.getElementById('app') ? window.document.getElementById('app').innerHTML : "(no #app)");
  console.log("=== full documentElement.outerHTML ===");
  fs.writeFileSync(outputPath, window.document.documentElement.outerHTML);
  console.log(`Wrote ${outputPath}, length:`, window.document.documentElement.outerHTML.length);
}, 500);
