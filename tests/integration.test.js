const test = require("node:test");
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { JSDOM } = require("jsdom");

const root = join(__dirname, "..");

async function openApp(savedIds = []) {
  const [html, quotes, app] = await Promise.all([
    readFile(join(root, "index.html"), "utf8"),
    readFile(join(root, "quotes.js"), "utf8"),
    readFile(join(root, "app.js"), "utf8"),
  ]);
  const dom = new JSDOM(html, {
    url: "https://quantplux.test/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  window.localStorage.setItem("quantplux-saved-verses", JSON.stringify(savedIds));
  window.eval(quotes);
  window.eval(app);

  return {
    dom,
    window,
    click(selector) {
      window.document.querySelector(selector).dispatchEvent(
        new window.MouseEvent("click", { bubbles: true }),
      );
    },
    close() {
      window.close();
    },
  };
}

test("theme selection updates the displayed verse and accessible selected state", async () => {
  const app = await openApp();

  try {
    app.click('.theme-chip[data-theme="Hope"]');

    assert.equal(app.window.document.querySelector("#verse-theme").textContent, "HOPE");
    assert.equal(
      app.window.document.querySelector('.theme-chip[data-theme="Hope"]').getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      app.window.document.querySelector("#moment-label").textContent,
      "A MOMENT TO KEEP",
    );
  } finally {
    app.close();
  }
});

test("saving a verse persists it and the saved drawer can remove it", async () => {
  const app = await openApp();

  try {
    const verseText = app.window.document.querySelector("#verse-text").textContent;
    app.click("#favorite-button");

    assert.equal(app.window.document.querySelector("#saved-count").textContent, "1");
    assert.equal(
      JSON.parse(app.window.localStorage.getItem("quantplux-saved-verses")).length,
      1,
    );

    app.click("#open-saved");
    assert.equal(app.window.document.querySelectorAll(".saved-item").length, 1);
    app.click(".remove-saved");

    assert.equal(app.window.document.querySelector("#saved-count").textContent, "0");
    assert.equal(
      JSON.parse(app.window.localStorage.getItem("quantplux-saved-verses")).length,
      0,
    );
    assert.ok(verseText);
  } finally {
    app.close();
  }
});

test("saved verse markup renders untrusted storage entries as text", async () => {
  const app = await openApp(["<img src=x onerror=alert(1)>"]);
  try {
    assert.equal(app.window.document.querySelector("#saved-count").textContent, "0");
    assert.equal(app.window.document.querySelectorAll("img[src=x]").length, 0);
  } finally {
    app.close();
  }
});
