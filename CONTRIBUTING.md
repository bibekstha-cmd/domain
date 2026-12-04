# Contributing & Maintenance

Thank you for maintaining or contributing to this portfolio repository.

## Local Development

Preview the exact production directory (`public/`) locally using Python's built-in HTTP server:

```bash
python -m http.server 8080 --directory public
```

Then visit `http://localhost:8080`.

## Guidelines

- Keep all deployable site files inside `public/`.
- Maintain semantic HTML, keyboard navigation, and WCAG AA color contrast in both light and dark modes.
- Keep `public/sitemap.xml` and `public/robots.txt` updated if you add or remove routes.
- Verify no broken links or invalid JSON/XML before pushing to `main`.
