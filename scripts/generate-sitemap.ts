import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { publicPaths, sitemapXml } from "../src/lib/sitemap";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Public backend configuration is required for sitemap generation.");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function articles() {
  const rows: { id: string; country_name: string | null }[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client.from("articles").select("id,country_name").eq("is_published", true).order("id").range(offset, offset + 999);
    if (error) throw new Error("Unable to read published articles for the sitemap.");
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

async function countries() {
  const rows: { name: string }[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client.from("countries").select("name").eq("is_visible", true).order("id").range(offset, offset + 999);
    if (error) throw new Error("Unable to read visible countries for the sitemap.");
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

const [articleRows, countryRows] = await Promise.all([articles(), countries()]);
const paths = publicPaths(articleRows, countryRows);
writeFileSync(resolve("public/sitemap.xml"), sitemapXml(paths));
console.log(`Generated sitemap with ${paths.length} public pages.`);