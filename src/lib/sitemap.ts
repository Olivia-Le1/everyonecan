export const SITE_URL = "https://everyonecan.lovable.app";

export function publicPaths(
  articles: { id: string; country_name: string | null }[],
  countries: { name: string }[],
) {
  return [...new Set([
    "/", "/articles", "/quiz",
    ...articles.map(({ id }) => `/article/${encodeURIComponent(id)}`),
    ...[...countries.map(({ name }) => name), ...articles.map(({ country_name }) => country_name)]
      .filter((name): name is string => Boolean(name))
      .map((name) => `/country/${encodeURIComponent(name)}`),
  ])];
}

export function sitemapXml(paths: string[]) {
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>${escape(SITE_URL + path)}</loc></url>`).join("\n")}\n</urlset>\n`;
}