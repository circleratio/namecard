#!/usr/bin/env python3
"""JPG画像の幅を640ピクセルにリサイズする(アスペクト比維持、拡大はしない)"""

import argparse
import sys
from pathlib import Path

from PIL import Image

TARGET_WIDTH = 640


def resize_image(input_path: Path, output_path: Path) -> None:
    with Image.open(input_path) as img:
        width, height = img.size

        if width <= TARGET_WIDTH:
            print(f"skip (width={width} <= {TARGET_WIDTH}): {input_path}")
            if input_path != output_path:
                img.save(output_path)
            return

        new_height = round(height * TARGET_WIDTH / width)
        resized = img.resize((TARGET_WIDTH, new_height), Image.LANCZOS)
        resized.save(output_path)
        print(f"resized {width}x{height} -> {TARGET_WIDTH}x{new_height}: {output_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("images", nargs="+", type=Path, help="リサイズするjpgファイル")
    parser.add_argument(
        "-o", "--output-dir", type=Path, default=None,
        help="出力先ディレクトリ(省略時は元ファイルを上書き)",
    )
    args = parser.parse_args()

    if args.output_dir:
        args.output_dir.mkdir(parents=True, exist_ok=True)

    for image_path in args.images:
        if not image_path.is_file():
            print(f"not found: {image_path}", file=sys.stderr)
            continue

        output_path = (
            args.output_dir / image_path.name if args.output_dir else image_path
        )
        resize_image(image_path, output_path)


if __name__ == "__main__":
    main()
