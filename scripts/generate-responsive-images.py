"""Generate the site's responsive photos and favicon with Pillow and libwebp."""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ORIGINALS = ROOT / "docs" / "image-licenses"
IMAGES = ROOT / "public" / "images"


def load_photo(path):
    with Image.open(path) as image:
        return ImageOps.exif_transpose(image).convert("RGB")


def save_variants(image, directory, name, widths, quality):
    for width in widths:
        if width > image.width:
            raise ValueError(f"{name}: {width}px exceeds source width {image.width}px")
        height = round(image.height * width / image.width)
        resized = image.resize((width, height), Image.Resampling.LANCZOS)
        path = directory / f"{name}-{width}.webp"
        resized.save(path, format="WEBP", quality=quality, method=6,
                     icc_profile=image.info.get("icc_profile"))
        print(f"{path.relative_to(ROOT)}: {width} x {height}, {path.stat().st_size} bytes")


def main():
    hero = load_photo(ORIGINALS / "hero/original/pexels-enginakyurt-38856585.jpg")
    save_variants(hero, IMAGES / "hero", "hero", (1120, 1440, 1920, 2560, 3200), 82)

    # Keep the full height and the crop anchor used by object-position: 59%.
    # The hero is at least 600px high when its width is at most 600px.
    left = round((hero.width - hero.height) * 0.59)
    mobile = hero.crop((left, 0, left + hero.height, hero.height))
    save_variants(mobile, IMAGES / "hero", "hero-mobile", (640, 960, 1280, 1600, 1800), 82)

    company = load_photo(ORIGINALS / "company/original/pexels-glazun0v-4505639.jpg")
    save_variants(company, IMAGES / "company", "company", (480, 768, 960, 1280, 1600, 1920), 82)

    research = load_photo(ORIGINALS / "research/original/pexels-edward-jenner-4031655.jpg")
    save_variants(research, IMAGES / "company", "research", (480, 768, 960, 1280, 1600), 82)

    # Use the emblem from the existing wordmark, centered on its original white.
    logo = load_photo(IMAGES / "apisfera-logo.jpg")
    emblem = logo.crop((0, 0, 106, 124))
    canvas = Image.new("RGB", (128, 128), "white")
    canvas.paste(emblem, (11, 2))
    canvas.save(ROOT / "public" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


if __name__ == "__main__":
    main()
