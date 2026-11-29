# Architecture rules
- Public engagement reads must follow article publication; authors and admins retain access to their own or managed records, so drafts are not exposed.
- Public site settings use an explicit page-copy key allowlist; admins can read all settings, so future private configuration is not automatically public.
- Private article-storage reads require an exact published article URL reference, uploader ownership, or an admin role; wildcard filename matching is forbidden because it can expose unrelated files.
- Database regression tests evaluate live policy predicates in rolled-back transactions, with actual client access checked separately; fixtures must not persist or modify file bytes.