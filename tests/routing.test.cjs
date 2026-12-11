const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const distPath = path.resolve(__dirname, "../dist");

function firstHeadScript(file) {
  const html = fs.readFileSync(path.join(distPath, file), "utf8");
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find((match) => match[1].includes("__route"));
  assert.ok(script, `${file} has an inline head script`);
  return script[1];
}

test("GitHub Pages 404 fallback preserves /admin for the client router", () => {
  const redirects = [];
  const location = {
    pathname: "/admin",
    search: "",
    hash: "",
    replace: (target) => redirects.push(target),
  };
  vm.runInNewContext(firstHeadScript("404.html"), { location, encodeURIComponent });
  assert.deepEqual(redirects, ["/?__route=%2Fadmin"]);
});

test("index restores the fallback URL before the client router starts", () => {
  let restoredPath;
  const location = { href: "https://roundnet-forli.it/?__route=%2Fadmin" };
  const history = {
    replaceState: (_state, _title, pathName) => {
      restoredPath = pathName;
    },
  };
  vm.runInNewContext(firstHeadScript("index.html"), {
    URL,
    window: { location, history },
  });
  assert.equal(restoredPath, "/admin");
});

test("public routes have static entry pages for GitHub Pages crawling", () => {
  for (const route of ["ets", "eventi", "galleria", "newsletter", "come-si-gioca"]) {
    const page = path.join(distPath, route, "index.html");
    assert.ok(fs.existsSync(page), `${route} has a static entry page`);
  }
});

test("index migrates existing hash links to clean paths", () => {
  let restoredPath;
  const location = {
    href: "https://roundnet-forli.it/?lang=it#/admin",
    hash: "#/admin",
    search: "?lang=it",
  };
  const history = {
    replaceState: (_state, _title, pathName) => {
      restoredPath = pathName;
    },
  };
  vm.runInNewContext(firstHeadScript("index.html"), {
    URL,
    window: { location, history },
  });

  assert.equal(restoredPath, "/admin?lang=it");
});

test("ETS route is declared in the application", () => {
  const source = fs.readFileSync(path.resolve(__dirname, "../src/App.tsx"), "utf8");
  assert.match(source, /path="\/ets"/);
});
