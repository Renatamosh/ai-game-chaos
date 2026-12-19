import { describe, expect, test } from "bun:test";
import { excludeAdminFromRobots, isAdminRole } from "../lib/admin-access";

describe("admin access", () => {
  test("only the admin role can open administrative tools", () => {
    expect(isAdminRole("admin")).toBe(true);
    for (const role of [null, undefined, "user", "editor", "", true]) {
      expect(isAdminRole(role)).toBe(false);
    }
  });
});

describe("admin crawler exclusion", () => {
  test("adds the exclusion without removing custom crawler rules", () => {
    const result = excludeAdminFromRobots("User-agent: *\nAllow: /\nDisallow: /private\nSitemap: https://omg-games.com/sitemap.xml");
    expect(result).toContain("Disallow: /admin");
    expect(result).toContain("Disallow: /private");
    expect(result).toContain("Sitemap: https://omg-games.com/sitemap.xml");
  });
  test("protects each custom group and preserves consecutive user agents", () => {
    const result = excludeAdminFromRobots("User-agent: Googlebot\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: *\nAllow: /");
    expect(result.split("Disallow: /admin")).toHaveLength(3);
    expect(result).toContain("User-agent: Googlebot\nUser-agent: Bingbot\n");
  });
  test("retains an existing exclusion and adds a default group when needed", () => {
    expect(excludeAdminFromRobots("User-agent: *\nDisallow: /admin").match(/Disallow: \/admin/g)).toHaveLength(1);
    expect(excludeAdminFromRobots("")).toContain("User-agent: *\nDisallow: /admin");
  });
});