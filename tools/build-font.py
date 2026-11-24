"""MoveStack 글꼴 만들기.

README의 글꼴 스택 'Anton','Black Han Sans'를 React Native에서 그대로 쓰려고 두 글꼴을 하나로 합친다.
RN은 글꼴 사이의 글자별 대체를 하지 않으므로, 라틴과 숫자는 Anton, 한글은 Black Han Sans에서 가져와
글꼴 하나(MoveStack)로 만든다. 두 글꼴 모두 SIL OFL 1.1이고 예약 이름이 없다.

실행: python tools/build-font.py  (fonttools 필요: pip install fonttools)
결과: assets/fonts/MoveStack-Regular.ttf, assets/fonts/OFL-Anton.txt, assets/fonts/OFL-BlackHanSans.txt
"""

import hashlib
import io
import pathlib
import urllib.request

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "fonts"
CACHE = ROOT / "tools" / ".cache"

# google/fonts 저장소의 고정 커밋. 원본이 바뀌어도 같은 결과가 나오도록 해시를 확인한다.
COMMIT = "06bfe0d62a98375cb09c942fa18e68bd32cff057"
BASE = f"https://raw.githubusercontent.com/google/fonts/{COMMIT}/ofl"
SOURCES = {
    "Anton-Regular.ttf": ("anton/Anton-Regular.ttf", "a4ba3a92350ebb031da0cb47630ac49eb265082ca1bc0450442f4a83ab947cab"),
    "BlackHanSans-Regular.ttf": ("blackhansans/BlackHanSans-Regular.ttf", "31960809284026681774a8e52dc19ebcad26cf69b0ad9d560f288296fbb52739"),
    "OFL-Anton.txt": ("anton/OFL.txt", "ee67e6ee22790b7929f1a3769ca2801d565c64b5a9096942c1adf5596de9c9e4"),
    "OFL-BlackHanSans.txt": ("blackhansans/OFL.txt", "c324192c8b3a988bae45a9a7e4ac1258b684739003bda114e0523423440457c9"),
}

# Black Han Sans에서 가져올 범위: 한글 자모, 한글 호환 자모, 한글 음절, 한국어에 쓰는 CJK 기호
HANGUL_RANGES = [(0x1100, 0x11FF), (0x3000, 0x303F), (0x3130, 0x318F), (0xAC00, 0xD7A3)]

FAMILY = "MoveStack"


def fetch(name: str) -> bytes:
    path, sha = SOURCES[name]
    CACHE.mkdir(parents=True, exist_ok=True)
    cached = CACHE / name
    data = cached.read_bytes() if cached.exists() else urllib.request.urlopen(f"{BASE}/{path}").read()
    if hashlib.sha256(data).hexdigest() != sha:
        raise SystemExit(f"{name} 해시가 다릅니다. 원본이 바뀌었는지 확인하세요")
    cached.write_bytes(data)
    return data


def strip(font: TTFont, unicodes: set[int]) -> TTFont:
    """필요한 글자만 남기고 힌팅을 뺀다. 힌팅이 다른 두 글꼴은 합칠 수 없고, 모바일 렌더링은 힌팅에 기대지 않는다."""
    opts = subset.Options()
    opts.hinting = False
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG"]
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    return font


def main() -> None:
    anton = TTFont(io.BytesIO(fetch("Anton-Regular.ttf")))
    han = TTFont(io.BytesIO(fetch("BlackHanSans-Regular.ttf")))

    anton_cps = set(anton.getBestCmap())
    han_cps = {cp for cp in han.getBestCmap() if any(a <= cp <= b for a, b in HANGUL_RANGES)} - anton_cps

    strip(anton, anton_cps)
    strip(han, han_cps)
    scale_upem(han, anton["head"].unitsPerEm)  # 1000 → 2048

    # Merger는 파일 경로를 받으므로 캐시에 중간 파일을 쓴다
    a_path, h_path = CACHE / "_anton.ttf", CACHE / "_han.ttf"
    anton.save(a_path)
    han.save(h_path)
    merged = Merger().merge([str(a_path), str(h_path)])
    # 세로 수치는 첫 글꼴(Anton)을 따른다. Merger가 lineGap을 큰 쪽(Black Han Sans)으로 잡으므로 되돌린다
    merged["hhea"].lineGap = 0
    merged["OS/2"].sTypoLineGap = 0
    a_path.unlink()
    h_path.unlink()

    copyright_text = (
        "Copyright 2020 The Anton Project Authors (https://github.com/googlefonts/AntonFont.git). "
        "Copyright 2015 The Black Han Sans Project Authors (https://github.com/zesstype/Black-Han-Sans)."
    )
    names = merged["name"]
    names.names = []
    for nid, value in {
        0: copyright_text,
        1: FAMILY,
        2: "Regular",
        3: f"{FAMILY}-Regular;merged from Anton and Black Han Sans",
        4: f"{FAMILY} Regular",
        5: "Version 1.000",
        6: f"{FAMILY}-Regular",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        14: "https://openfontlicense.org",
    }.items():
        names.setName(value, nid, 3, 1, 0x409)
        names.setName(value, nid, 1, 0, 0)

    OUT.mkdir(parents=True, exist_ok=True)
    merged.save(OUT / f"{FAMILY}-Regular.ttf")
    for lic in ("OFL-Anton.txt", "OFL-BlackHanSans.txt"):
        (OUT / lic).write_bytes(fetch(lic))

    check = TTFont(OUT / f"{FAMILY}-Regular.ttf")
    cmap = check.getBestCmap()
    hangul = sum(1 for c in cmap if 0xAC00 <= c <= 0xD7A3)
    print(f"{FAMILY}-Regular.ttf: 글리프 {len(check.getGlyphOrder())}, 한글 음절 {hangul}, 라틴 {sum(1 for c in cmap if c < 0x250)}")


if __name__ == "__main__":
    main()
