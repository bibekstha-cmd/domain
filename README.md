# Prasanna Shrestha — Geomatics Engineering Portfolio

Personal portfolio for **Prasanna Shrestha**, a fourth-year Geomatics Engineering student specializing in **Spatial Data Analysis**, **GIS**, **Remote Sensing**, and **Photogrammetry**.

Structured for new domain registration, GitHub version control, and direct deployment on **Cloudflare Pages** or **Cloudflare Workers Static Assets**.

## Folder Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/validate.yml
├── public/                     # Production web root deployed to Cloudflare
│   ├── .well-known/security.txt
│   ├── assets/
│   │   ├── favicon.svg
│   │   ├── og-image.svg
│   │   └── projects/
│   ├── css/styles.css
│   ├── js/
│   │   ├── theme-init.js
│   │   └── main.js
│   ├── _headers                # Cloudflare Pages security & caching headers
│   ├── _redirects              # Cloudflare Pages redirect rules
│   ├── 404.html
│   ├── humans.txt
│   ├── index.html
│   ├── privacy.html
│   ├── robots.txt
│   ├── site.webmanifest
│   └── sitemap.xml
├── scripts/
│   ├── configure.py            # Set your registered domain & contact email across all files
│   └── verify.py               # Validate manifests, XML, and local asset links
├── .editorconfig
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── wrangler.jsonc              # Cloudflare Workers Static Assets config
```

## 1. Set Your Registered Domain & Contact Email

Once your domain and email are ready, run:

```bash
python scripts/configure.py --domain yourdomain.com --email your-email@yourdomain.com
```

Verify everything passes:

```bash
python scripts/verify.py
```

## 2. Preview Locally

```bash
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Open `http://127.0.0.1:8080` in your browser.

## 3. Deploy to Cloudflare

1. Push this folder to a GitHub repository (`main` branch).
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repository.
3. Leave **Build command** blank and set **Build output directory** to `public`.
4. Attach your custom domain under **Custom domains**.
