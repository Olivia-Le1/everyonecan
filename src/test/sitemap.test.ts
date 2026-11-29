import { describe, expect, it } from "vitest";
import { publicPaths } from "../lib/sitemap";

describe("public sitemap destinations", () => {
  it("includes public listings and all supplied published article paths", () => {
    const paths = publicPaths([{ id: "published-story", country_name: "South Korea" }], [{ name: "France" }]);
    expect(paths).toEqual(["/", "/articles", "/quiz", "/article/published-story", "/country/France", "/country/South%20Korea"]);
  });
  it("omits private and removed routes", () => {
    const paths = publicPaths([], []);
    expect(paths).not.toContain("/admin");
    expect(paths).not.toContain("/auth");
    expect(paths).not.toContain("/months");
  });
  it("deduplicates country destinations", () => {
    expect(publicPaths([{ id: "one", country_name: "France" }], [{ name: "France" }]).filter(path => path === "/country/France")).toHaveLength(1);
  });
});