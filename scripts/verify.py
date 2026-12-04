"""Lightweight static site and metadata verification script."""

from __future__ import annotations

import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

REQUIRED_FILES = [
    "wrangler.jsonc",
    ".gitignore",
    "README.md",
    "LICENSE",
    "public/index.html",
    "public/404.html",
    "public/privacy.html",
    "public/_headers",
    "public/_redirects",
    "public/robots.txt",
    "public/sitemap.xml",
    "public/humans.txt",
    "public/site.webmanifest",
    "public/.well-known/security.txt",
    "public/css/styles.css",
    "public/js/theme-init.js",
    "public/js/main.js",
    "public/assets/favicon.svg",
    "public/assets/og-image.svg",
]


def strip_json_comments(text: str) -> str:
    pattern = re.compile(r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*[\s\S]*?\*/')
    return pattern.sub(lambda m: m.group(1) or "", text)


def check_required_files() -> list[str]:
    errors: list[str] = []
    for rel in REQUIRED_FILES:
        if not (ROOT / rel).is_file():
            errors.append(f"Missing required file: {rel}")
    return errors


def check_structured_files() -> list[str]:
    errors: list[str] = []
    for rel, strip_comments in [
        ("wrangler.jsonc", True),
        ("public/site.webmanifest", False),
    ]:
        path = ROOT / rel
        if path.is_file():
            raw = path.read_text(encoding="utf-8")
            if strip_comments:
                raw = strip_json_comments(raw)
            try:
                json.loads(raw)
            except json.JSONDecodeError as exc:
                errors.append(f"Invalid JSON in {rel}: {exc}")

    sitemap = PUBLIC / "sitemap.xml"
    if sitemap.is_file():
        try:
            ET.fromstring(sitemap.read_text(encoding="utf-8"))
        except ET.ParseError as exc:
            errors.append(f"Invalid XML in public/sitemap.xml: {exc}")

    return errors


def check_local_asset_references() -> list[str]:
    errors: list[str] = []
    pattern = re.compile(r"""(?:src|href)=["'](/[^"'#?]+)["']""")

    for html_file in PUBLIC.glob("*.html"):
        content = html_file.read_text(encoding="utf-8")
        for match in pattern.findall(content):
            if match == "/":
                continue
            target = PUBLIC / match.lstrip("/")
            if not target.exists():
                errors.append(f"Broken local reference '{match}' in {html_file.name}")
    return errors


def main() -> int:
    errors = [
        *check_required_files(),
        *check_structured_files(),
        *check_local_asset_references(),
    ]
    if errors:
        print("Verification failed:")
        for err in errors:
            print(f" - {err}")
        return 1

    print("All portfolio files, JSON/XML manifests, and local asset links passed verification.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
