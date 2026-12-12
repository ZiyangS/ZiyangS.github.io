"""Create one editable, offline Reveal.js template. Python 3.9+, standard library."""
from pathlib import Path
from urllib.request import urlopen
from tempfile import TemporaryDirectory
import argparse
import shutil

HERE = Path(__file__).resolve().parents[1] / "assets"
TALKS = "aquastar/talks/785f67d74973e0cf659a5aa8e5be6a5ceaf34767/"
BIBM = TALKS + "koopman-seizure/2026-12-02-bibm-dallas/"
SHARED = TALKS + "music-to-brain/shared/"
REVEAL = "hakimel/reveal.js/6b8c64ffa8fddd9ed4bcd92bcfd37b67ba410244/"
FILES = {
    "style.css": SHARED + "style.css", "overview.js": BIBM + "overview.js",
    "build.py.txt": BIBM + "src/build.py",
    "reveal.css": REVEAL + "dist/reveal.css", "reveal.js": REVEAL + "dist/reveal.js",
    "notes.js": REVEAL + "plugin/notes/notes.js", "LICENSE": REVEAL + "LICENSE",
}
for face in ("roman-lf", "bold-lf", "italic", "roman-osf"):
    name = f"etbook-{face}.woff"
    FILES[name] = SHARED + "fonts/" + name

def theme(raw, build):
    # Use only the overview CSS from the Python source. Never run that file.
    grid = ".reveal .ov-grid" + build.split(".reveal .ov-grid", 1)[1].split("'''", 1)[0]
    grid = grid.format(BG="#FBFAF7", FONT="et-book,Georgia,serif", INK2="#5F5D50",
                       RULE="#D7D2CB", AXIS="#ACA39A", ACC="#00694E", ACC_T="#004D39", GROUP="#F1EDE7")
    for old, new in {"#F76902":"#00694E", "#C45200":"#004D39", "#FAD6BA":"#E5F3ED",
                     "#FDEFE3":"#E5F3ED", "#DA291C":"#C43232", "#A39E93":"#4C5B66",
                     "#009CBD":"#4C5B66", "#7D55C7":"#4C5B66", "#DCD1EB":"#EFEBE5"}.items():
        raw = raw.replace(old, new)
    return f"/* Zhiqian Chen, {TALKS} • OHIO adaptation */\n" + raw + "\n" + grid

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("output", type=Path, help="New folder for the deck")
    p.add_argument("--cache", type=Path, default=Path.home()/".cache"/"ohio-slides"/"785f67d7-5.1.0")
    args = p.parse_args()
    dest = args.output.resolve()
    if dest.exists():
        p.error(f"Choose a new folder. Existing path left untouched: {dest}")
    args.cache.mkdir(parents=True, exist_ok=True)
    for name, source in FILES.items():
        file = args.cache / name
        if not file.is_file():
            print("Fetching", name)
            with urlopen("https://raw.githubusercontent.com/" + source, timeout=40) as response:
                data = response.read()
            if not data or data.lstrip().lower().startswith(b"<!doctype"):
                raise ValueError("Unexpected response for " + source)
            file.write_bytes(data)
    dest.parent.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=dest.parent) as tmp:
        out = Path(tmp)/"deck"
        assets = out/"assets"
        (assets/"fonts").mkdir(parents=True)
        for name in FILES:
            if name in ("style.css", "build.py.txt"):
                continue
            target = assets/"fonts" if name.endswith(".woff") else assets
            shutil.copyfile(args.cache/name, target/name)
        css = theme(*[(args.cache/x).read_text(encoding="utf8") for x in ("style.css", "build.py.txt")])
        (assets/"style.css").write_text(css, encoding="utf8")
        shutil.copyfile(HERE/"template.html", out/"index.html")
        out.rename(dest)
    print(dest/"index.html")

if __name__ == "__main__":
    main()
