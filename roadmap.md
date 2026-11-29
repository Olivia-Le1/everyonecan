# Selected security fixes
- [x] Restrict comment reads to published articles, their authors, and admins.
- [x] Restrict like reads to published articles, their owners, and admins.
- [x] Expose only recognized page-copy settings to visitors.
- [x] Restrict article-file reads to published references, uploaders, and admins.
- [x] Four live-policy regression tests passed; public article and comment sign-in prompt checked.
- [x] Update only the four selected security findings.

Verification limitation: restored browser session redirects to sign-in, so signed-in heart/comment and administrator flows were not verified; no unrelated authentication changes made.

# SEO corrections
- [ ] Add and verify a sitemap covering public pages and published articles.
- [ ] Add the homepage sharing URL; preview image awaits a public HTTPS image URL from the user.
- [ ] Make published article bodies readable without login, as approved; keep draft access and comment permissions unchanged.
- [ ] Verify navigation, update completed findings, and save changes.