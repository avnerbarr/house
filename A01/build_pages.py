"""Run python3 A01/build_pages.py PATH_TO_PAGES_WORKTREE to assemble the site."""
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[1]
DESIGNS = [
    "Two-Blocks.html", "Olive-Court.html", "Olive-Court-C.html",
    "Olive-Court-D.html", "Olive-Court-E.html", "Olive-Court-F.html", "Olive-Court-G.html", "Olive-Court-H.html",
]


def build(destination):
    if destination.resolve() == ROOT:
        raise ValueError("Choose a separate output directory to preserve the standalone models")
    destination.mkdir(parents=True, exist_ok=True)
    for source in DESIGNS:
        html = (ROOT / source).read_text()
        if html.count('id="design"') != 1 or 'data-file="Olive-Court-C.html"' not in html:
            raise ValueError(f"Missing or invalid design selector in {source}")
        target = "index.html" if source == "Olive-Court-C.html" else source
        html = html.replace('data-file="Olive-Court-C.html"', 'data-file="index.html"', 1)
        (destination / target).write_text(html)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    build(parser.parse_args().destination)
