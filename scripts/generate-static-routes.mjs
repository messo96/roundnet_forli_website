import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const siteUrl = 'https://roundnet-forli.it';
const distDirectory = path.resolve('dist');
const template = readFileSync(path.join(distDirectory, 'index.html'), 'utf8');
const pages = JSON.parse(readFileSync('src/data/seo-pages.json', 'utf8'));

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${escapeRegExp(key)}")[^>]*>`);
  if (!pattern.test(html)) throw new Error(`Missing ${attribute} metadata: ${key}`);
  return html.replace(pattern, `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`);
}

function createRouteHtml(route, metadata) {
  const canonicalUrl = `${siteUrl}${route}/`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(metadata.title)}</title>`);

  html = replaceMeta(html, 'name', 'description', metadata.description);
  html = replaceMeta(html, 'name', 'robots', 'index,follow');
  html = replaceMeta(html, 'property', 'og:title', metadata.title);
  html = replaceMeta(html, 'property', 'og:description', metadata.description);
  html = replaceMeta(html, 'property', 'og:url', canonicalUrl);
  html = replaceMeta(html, 'name', 'twitter:title', metadata.title);
  html = replaceMeta(html, 'name', 'twitter:description', metadata.description);
  html = html.replace(
    /<link\b(?=[^>]*\brel="canonical")[^>]*>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: metadata.title,
    description: metadata.description,
    url: canonicalUrl,
    inLanguage: 'it-IT',
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#organization` },
  };
  if (route === '/ets') {
    structuredData.mentions = {
      '@type': 'SportsEvent',
      name: 'ETS Forlì 2027',
      description: 'Tappa dell’European Tour Series organizzata da Roundnet Forlì a Meldola nel giugno 2027.',
      location: {
        '@type': 'Place',
        name: 'Meldola, Italia',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Meldola',
          addressCountry: 'IT',
        },
      },
      organizer: { '@id': `${siteUrl}/#organization` },
    };
  }
  const schema = JSON.stringify(structuredData).replaceAll('<', '\\u003c');
  const headClosePattern = /(\r?\n[ \t]*)<\/head>(?=(?:[ \t]*\r?\n)+[ \t]*<body\b)/;
  if (!headClosePattern.test(html)) throw new Error('Could not locate the document head boundary.');
  return html.replace(
    headClosePattern,
    (_match, indentation) =>
      `${indentation}<script id="route-structured-data" type="application/ld+json">${schema}</script>${indentation}</head>`,
  );
}

for (const [route, metadata] of Object.entries(pages)) {
  if (route === '/') continue;
  if (!/^\/[a-z0-9-]+$/.test(route)) throw new Error(`Unsupported static route: ${route}`);

  const routeDirectory = path.join(distDirectory, route.slice(1));
  mkdirSync(routeDirectory, { recursive: true });
  writeFileSync(path.join(routeDirectory, 'index.html'), createRouteHtml(route, metadata));
}

// Entry statica non indicizzata per /admin così GitHub Pages e server statici
// rispondono direttamente con HTTP 200 senza passare da un 404 in console.
const adminDirectory = path.join(distDirectory, 'admin');
mkdirSync(adminDirectory, { recursive: true });
let adminHtml = template.replace(
  /<title>[\s\S]*?<\/title>/,
  '<title>Area Riservata Admin | Roundnet Forlì</title>',
);
adminHtml = replaceMeta(adminHtml, 'name', 'robots', 'noindex,nofollow');
writeFileSync(path.join(adminDirectory, 'index.html'), adminHtml);
