"""Personalization script to bind your registered domain and contact email across all files."""

from __future__ import annotations

import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent

TARGET_FILES = [
    "README.md",
    "SECURITY.md",
    "wrangler.jsonc",
    "public/index.html",
    "public/404.html",
    "public/privacy.html",
    "public/_redirects",
    "public/robots.txt",
    "public/sitemap.xml",
    "public/humans.txt",
    "public/site.webmanifest",
    "public/.well-known/security.txt",
    "public/js/main.js",
    "public/assets/og-image.svg",
]


def prompt_value(label: str, default: str) -> str:
    value = input(f"{label} [{default}]: ").strip()
    return value or default


def slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9-]+", "-", value.lower()).strip("-")
    return cleaned or "portfolio"


def main() -> None:
    parser = argparse.ArgumentParser(description="Set domain and email placeholders.")
    parser.add_argument("--domain", help="Registered domain name, e.g. prasannashrestha.com")
    parser.add_argument("--email", help="Contact email address")
    args = parser.parse_args()

    domain = args.domain or prompt_value("Domain name (no https://)", "yourdomain.com")
    domain = domain.removeprefix("https://").removeprefix("http://").strip("/")
    email = args.email or prompt_value("Contact email", f"hello@{domain}")

    worker_slug = f"{slugify(domain.split('.')[0])}-portfolio"

    replacements = [
        ("prasanna-shrestha-portfolio", worker_slug),
        ("hello@yourdomain.com", email),
        ("yourdomain.com", domain),
    ]

    updated = 0
    for rel_path in TARGET_FILES:
        file_path = ROOT / rel_path
        if not file_path.exists():
            continue
        original = file_path.read_text(encoding="utf-8")
        modified = original
        for old, new in replacements:
            modified = modified.replace(old, new)
        if modified != original:
            file_path.write_text(modified, encoding="utf-8", newline="\n")
            updated += 1
            print(f"Updated {rel_path}")

    print(f"\nDone. Updated {updated} file(s) for {domain} ({email}).")


if __name__ == "__main__":
    main()
