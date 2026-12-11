const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

test("sitemap lists public routes and robots excludes admin", () => {
  const sitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
  const robots = fs.readFileSync(path.join(root, "public/robots.txt"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  assert.ok(urls.includes("https://roundnet-forli.it/"));
  assert.ok(urls.includes("https://roundnet-forli.it/ets/"));
  assert.ok(!urls.some((url) => url.includes("/admin")));
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Sitemap: https:\/\/roundnet-forli\.it\/sitemap\.xml/);
});

test("page metadata targets Roundnet Forlì and the ETS stop in Meldola", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const pages = JSON.parse(fs.readFileSync(path.join(root, "src/data/seo-pages.json"), "utf8"));
  const app = fs.readFileSync(path.join(root, "src/App.tsx"), "utf8");
  const etsPage = fs.readFileSync(path.join(root, "src/pages/ETSPage.tsx"), "utf8");

  assert.match(html, /SportsOrganization/);
  assert.match(html, /Roundnet Forlì/);
  assert.equal(pages["/ets"].title, "ETS Forlì a Meldola | Roundnet Forlì");
  assert.match(pages["/ets"].description, /European Tour Series \(ETS Forlì\) nel giugno 2027/);
  assert.match(app, /addressLocality: 'Meldola'/);
  assert.match(app, /noindex,nofollow/);
  assert.match(etsPage, /Roundnet Forlì organizza a Meldola una tappa dell’European Tour Series/);
});

test("sitemap routes have crawlable static HTML with canonical URLs", () => {
  const sitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]));
  for (const url of urls) {
    if (url.pathname === "/") continue;
    const routeHtml = path.join(root, "dist", url.pathname.slice(1), "index.html");
    assert.ok(fs.existsSync(routeHtml), `${url.pathname} has a generated HTML page`);
    const html = fs.readFileSync(routeHtml, "utf8");
    assert.ok(html.includes(`<link rel="canonical" href="${url.href}" />`), `${url.pathname} has a matching canonical URL`);
  }
});

test("ETS structured data is outside the inlined JavaScript bundle", () => {
  const html = fs.readFileSync(path.join(root, "dist/ets/index.html"), "utf8");
  const moduleScript = html.match(/<script\b(?=[^>]*\btype="module")[^>]*>([\s\S]*?)<\/script>/);
  const structuredData = [...html.matchAll(/<script id="route-structured-data" type="application\/ld\+json">/g)];

  assert.ok(moduleScript, "the route includes its application module");
  assert.equal(structuredData.length, 1, "route metadata is emitted once");
  assert.doesNotMatch(moduleScript[1], /<script id="route-structured-data"/);
});
