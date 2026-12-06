# Fanity Labs Cloudflare migration

The target is the current fanitylabs Framer editor on main. The homepage, Careers page, blog index and four articles use Framer Preview captures at Desktop Wide, Laptop, Tablet and Phone. Alras uses the original Framer code components. Swyftflo uses the editor's layer data. The six CMS case studies use a responsive layout based on the current Framer template and migrated collection fields. The source snapshots are private working files. Cloudflare serves only the generated `dist/` directory.

## Run locally

With Node.js 22 or later, run `npm ci`, `npm run build` and `npm run preview`. Open http://127.0.0.1:4173. The build includes 15 routes, a 404 page, and local images and videos. The four imported collections are stored as editable JSON.

## Cloudflare target

The target is Cloudflare Workers Static Assets. Run `npm run deploy:check` after building to validate the static output. To connect the private repository through Workers Builds, use the `main` branch and repository root with these settings.

| Setting | Value |
| --- | --- |
| Worker name | `fanitylabs-cloudflare` |
| Build command | `npm run build` |
| Deploy command | `npm run deploy` |

The build uses extensionless routes, a custom 404 response and noindex controls during migration.

The local browser checks covered the 15 routes and 404 behavior at 1440, 1280, 900 and 390 px. The original Matter webfonts are absent from the migration, so Inter is the fallback. Exact visual parity and inquiry delivery remain open.

## Published source

The public Framer site displays an older homepage and a portfolio template at `/page`. The current editor is the agreed migration source. The legacy route needs a cutover decision. The bare `fanitylabs.com` homepage and sitemap requests timed out, and the `www` hostname served a registrar parking page.

## Before launch

- Confirm the production hostname and the destination for the legacy `/page` URL.
- Finish the side-by-side visual comparison at the source breakpoints. Add licensed Matter webfonts and configure inquiry delivery before launch.
- Review the client portfolio, growth claims, job listings, and CMS publication status against the version intended for launch. The editor snapshot includes unpublished differences.
- Check production metadata, redirects and canonical URLs. Verify the webfont license and any third-party integrations.
- Compare a Cloudflare preview to the approved production source before routing the production hostname to it.
