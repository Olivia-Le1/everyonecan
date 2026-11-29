import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

const connectionAvailable = Boolean(process.env.PGHOST);

// Requires the privileged test connection. Every fixture is rolled back,
// including storage metadata; no actual file contents are created or changed.
function checkAccess(select: string) {
  if (!connectionAvailable) throw new Error("A managed database test connection is required.");
  const published = randomUUID();
  const draft = randomUUID();
  const prefix = `security-tests/${published}`;
  const key = `security_private_${published}`;
  const query = select
    .split("PUBLISHED_ID").join(published)
    .split("DRAFT_ID").join(draft)
    .split("FILE_PREFIX").join(prefix)
    .split("PRIVATE_KEY").join(key)
    .split("public.article_comments").join("pg_temp.permitted_article_comments")
    .split("public.article_likes").join("pg_temp.permitted_article_likes")
    .split("public.site_settings").join("pg_temp.permitted_site_settings")
    .split("storage.objects").join("pg_temp.permitted_objects");
  const input = `
BEGIN;
INSERT INTO public.articles (id,title,description,image_url,country_flag,country_name,is_published)
VALUES ('${published}','Security fixture','Fixture','https://example.invalid/storage/v1/object/sign/articles/${prefix}/public.jpg?token=fixture','🌏','Fixture',true),
('${draft}','Security fixture','Fixture','https://example.invalid/storage/v1/object/sign/articles/${prefix}/draft.jpg?token=fixture','🌏','Fixture',false);
INSERT INTO public.article_comments (article_id,user_id,author_name,content)
SELECT a.id, r.user_id, 'Fixture', 'Fixture'
FROM public.articles a CROSS JOIN (SELECT user_id FROM public.user_roles WHERE role='admin' LIMIT 1) r
WHERE a.id IN ('${published}','${draft}');
INSERT INTO public.article_likes (article_id,user_id)
SELECT a.id, r.user_id FROM public.articles a CROSS JOIN
(SELECT user_id FROM public.user_roles WHERE role='admin' LIMIT 1) r
WHERE a.id IN ('${published}','${draft}');
INSERT INTO public.site_settings (key,value,label) VALUES ('${key}','Private fixture','Fixture');
INSERT INTO storage.objects (bucket_id,name,owner_id)
SELECT 'articles', n, r.user_id::text FROM
(VALUES ('${prefix}/public.jpg'), ('${prefix}/draft.jpg'), ('${prefix}/orphan.jpg'), ('${prefix}/%.jpg')) AS names(n)
CROSS JOIN (SELECT user_id FROM public.user_roles WHERE role='admin' LIMIT 1) r;
-- The managed connection cannot impersonate client roles. Evaluate the live
-- anonymous policy predicates; signed-in access is checked in the browser.
DO $$ DECLARE p record; BEGIN
  FOR p IN
    SELECT schemaname, tablename, string_agg('(' || qual || ')', ' OR ') AS predicate
    FROM pg_policies
    WHERE cmd='SELECT'
      AND 'anon'::name = ANY(roles)
      AND ((schemaname='public' AND tablename IN ('article_comments','article_likes','site_settings'))
        OR (schemaname='storage' AND tablename='objects'))
    GROUP BY schemaname,tablename
  LOOP
    EXECUTE format('CREATE TEMP VIEW %I AS SELECT * FROM %I.%I WHERE %s',
      'permitted_' || p.tablename, p.schemaname, p.tablename, p.predicate);
  END LOOP;
END $$;
${query};
ROLLBACK;
`;
  try {
    return execFileSync("psql", ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1"], {
      input,
      env: process.env,
      stdio: ["pipe", "pipe", "pipe"],
      encoding: "utf8",
    }).trim();
  } catch (error) {
    // Include database statement errors only, never connection diagnostics.
    const stderr = error && typeof error === "object" && "stderr" in error
      ? String(error.stderr) : "";
    const statementError = stderr.match(/ERROR:[^\n]*/)?.[0] ?? "Connection unavailable";
    throw new Error(`Database access regression failed: ${statementError}`);
  }
}

describe("live selected security policy predicates", () => {
  it("visitors see one published comment and no draft comments", () => {
    expect(checkAccess("SELECT count(*) FROM public.article_comments WHERE article_id IN ('PUBLISHED_ID','DRAFT_ID')")).toBe("1");
  });

  it("visitors see one published like and no draft likes", () => {
    expect(checkAccess("SELECT count(*) FROM public.article_likes WHERE article_id IN ('PUBLISHED_ID','DRAFT_ID')")).toBe("1");
  });

  it("visitors can read page copy but cannot read an unknown private setting", () => {
    expect(checkAccess("SELECT count(*) FILTER (WHERE key='hero_title'), count(*) FILTER (WHERE key='PRIVATE_KEY') FROM public.site_settings")).toBe("1|0");
  });

  it("visitors see only the exact published file, not drafts, orphans, or wildcards", () => {
    expect(checkAccess("SELECT count(*), count(*) FILTER (WHERE name='FILE_PREFIX/public.jpg') FROM storage.objects WHERE bucket_id='articles' AND name LIKE 'FILE_PREFIX/%'")).toBe("1|1");
  });

});