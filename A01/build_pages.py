"""Run python3 A01/build_pages.py PATH_TO_PAGES_WORKTREE to assemble the site."""
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[1]
DESIGNS = [
    ("A", "Two Blocks", "Two-Blocks.html", "Two-Blocks.html"),
    ("B", "Olive Court", "Olive-Court.html", "Olive-Court.html"),
    ("C", "Olive Court Compact", "Olive-Court-C.html", "index.html"),
    ("D", "Olive Court Open", "Olive-Court-D.html", "Olive-Court-D.html"),
    ("E", "Olive Court Driveway Unit", "Olive-Court-E.html", "Olive-Court-E.html"),
]

STYLE = """
<style>
#design{pointer-events:auto;width:113px;padding:0 8px;background-color:#fffffff5;
border:1px solid #203f3226;box-shadow:0 2px 8px #1c342811;font-size:14px}
#design:hover{background-color:#e6eee9}
@media(max-width:900px){header svg,header small{display:none}header{font-size:19px}}
@media(max-width:840px){header{top:6px;gap:8px}#design{height:32px;font-size:13px;width:104px}}
@media(max-width:350px){header div{display:none}}
</style>
"""


def build(destination):
    if destination.resolve() == ROOT:
        raise ValueError("Choose a separate output directory to preserve the standalone models")
    destination.mkdir(parents=True, exist_ok=True)
    for current, _, source, target in DESIGNS:
        html = (ROOT / source).read_text()
        options = ''.join(
            f'<option title="{name}" value="{page}"{" selected" if key == current else ""}>Design {key}</option>'
            for key, name, _, page in DESIGNS
        )
        selector = ('<select id="design" aria-label="Switch house design" autocomplete="off" '
                    'onchange="location.assign(this.value)">' + options + '</select>')
        if '</header>' not in html or '</head>' not in html:
            raise ValueError(f"Missing viewer header in {source}")
        html = html.replace('</head>', STYLE + '</head>', 1)
        (destination / target).write_text(html.replace('</header>', selector + '</header>', 1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    build(parser.parse_args().destination)
