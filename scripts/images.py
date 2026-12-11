"""Optimise the original primadent.com.ua photography into responsive WebP.

Usage:  python3 scripts/images.py <raw_dir> <out_dir> <manifest.json>

<raw_dir> holds the originals downloaded from primadent.com.ua/wp-content/uploads,
named "<year>_<month>_<file>" (slashes replaced with underscores).
Every key below becomes <out_dir>/<key>-<width>.webp plus an entry in the manifest
(intrinsic size + generated widths), which the page builder uses for srcset/width/height.
"""
import json
import os
import sys

from PIL import Image, ImageOps

RAW, OUT, MANIFEST = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)

WIDE = [480, 800, 1200, 1600, 2000]
MID = [480, 800, 1200]
THUMB = [360, 720]
PORTRAIT = [360, 600, 900]
FULL = [480, 1000, 1600]

# key: (raw file, widths, optional crop box as fractions (l, t, r, b))
IMAGES = {
    # --- Interiors & people (editorial) ---
    "team": ("x_8A5A2997.jpg", WIDE, None),
    "reception": ("x_7A6A6550.jpg", WIDE, None),
    "stairs": ("x_7A6A6541.jpg", WIDE, None),
    "stairs-top": ("2018_12_7A6A6530-e1546025747949.jpg", MID, None),
    "ivan-cabinet": ("2018_12_7A6A6668.jpg", WIDE, None),
    "ivan-patient": ("2018_12_7A6A6687.jpg", MID, None),
    "alina-cabinet": ("2018_12_7A6A6648.jpg", MID, None),
    "doctor-cabinet": ("2018_12_7A6A6609.jpg", MID, None),
    "doctor-teal": ("2019_02_7A6A6100-1.jpg", MID, None),
    "treatment": ("2018_12_7A6A6721-1.jpg", WIDE, None),
    "treatment-2": ("2018_12_7A6A6728-1.jpg", MID, None),
    "treatment-3": ("2018_12_7A6A6717-1.jpg", MID, None),
    "cabinet-red": ("2018_12_7A6A6678.jpg", WIDE, None),
    "cabinet-purple": ("2018_12_7A6A6492.jpg", MID, None),
    "cabinet-teal": ("2018_12_7A6A6731.jpg", MID, None),
    "cabinet-white": ("2018_12_7A6A6621-1.jpg", MID, None),
    "cabinet-9b": ("2018_10_Kab-9b-1.jpg", MID, None),
    "cabinet-3a": ("2018_10_kab-3a-1536x1024.jpg", MID, None),
    "cabinet-7": ("2018_10_KAB-7-1-1-1536x1024.jpg", MID, None),
    "cabinet-8": ("2018_10_kab-8-b-1-1536x1024.jpg", MID, None),
    "cabinet-9v": ("2018_10_Kab-9v-1536x1024.jpg", MID, None),
    "xray-room": ("2018_10_rentgen-kab-1536x1024.jpg", MID, None),
    "xray": ("2019_01_7A6A6117.jpg", MID, None),
    "diagnostics-laptop": ("2019_01_7A6A6121.jpg", MID, None),
    "diagnostics-alina": ("2018_10_7A6A6123.jpg", MID, None),
    "ivan-standing": ("2018_12_7A6A6694.jpg", MID, None),
    "reception-desk": ("2018_12_retseptsiya-1-80-1534x1024.jpg", MID, None),
    "hall": ("2018_12_7A6A6660-1536x1024.jpg", MID, None),
    "hall-2": ("2018_12_7A6A6540-1536x1024.jpg", MID, None),
    "hall-3": ("2018_12_7A6A6560-1536x1024.jpg", MID, None),
    "hall-4": ("2018_12_7A6A6520-1536x1024.jpg", MID, None),
    "hall-5": ("2018_12_7A6A6543-1536x1024.jpg", MID, None),
    "hall-6": ("2018_12_7A6A6588-1536x1024.jpg", MID, None),
    "hall-7": ("2018_12_7A6A6585-1536x1024.jpg", MID, None),
    "sterilization": ("2019_01_7A6A6578.jpg", MID, None),
    "sterilization-2": ("2018_12_Cterelizatsijna-2-1536x1024.jpg", MID, None),
    "physiodispenser": ("2018_12_DSC_2261.jpg", MID, None),
    "prophyflex": ("2018_12_DSC_2269.jpg", MID, None),
    "endophorese": ("2019_01_DSC_2204.jpg", MID, None),
    "inspe": ("2018_12_INSPE.jpg", MID, None),
    "lab": ("2018_12_Ortopediya-v-stomatologii.-TSeny-na-zubnuyu-ortopediyu-v-Odesse-1024x683.jpg", MID, None),
    "duo": ("2023_06_YUN-1280x1920.jpg", MID, None),
    "assistants": ("2023_06_8A5A3524-1280x1920.jpg", MID, None),
    "equipment-v1": ("2023_06_8A5A2782PODARUNOK-1280x1920.jpg", MID, None),
    "equipment-v2": ("2023_06_8A5A2793-1280x1920.jpg", MID, None),
    "equipment-v3": ("2023_06_8A5A2803PODARUNOK-1280x1920.jpg", MID, None),
    "equipment-v4": ("2023_06_8A5A2804-1280x1920.jpg", MID, None),
    "exterior": ("2018_12_20-1920x823.png", [576], (0.36, 0.02, 0.66, 0.86)),  # entrance, cropped from the 360° panorama
    "kids-1": ("2018_10_DSC01958.jpg", MID, None),
    "kids-2": ("2018_10_DSC01961-1.jpg", MID, None),
    "kids-3": ("2018_10_DSC01964-1.jpg", MID, None),
    "hygiene": ("2018_10_1.jpg", MID, None),
    "therapy-1": ("2019_12_zobrazhennya_viber_2019-12-09_12-41-48-600x800.jpg", [480, 600], None),
    "therapy-2": ("2019_12_72786334_540009153440200_6405348336437559296_o-800x600.jpg", [480, 800], None),
    "surgery-1": ("2019_12_72257952_533338180773964_7164724745080930304_n-800x800.jpg", [480, 800], None),
    "surgery-2": ("2019_12_andrij.jpg", [480, 598], None),
    "implant-render": ("2019_12_Bez-imeni22.jpg", [344], None),
    "implant-render-2": ("2019_12_21.jpg", [342], None),
    "implant-1": ("2019_12_56578139_417565279017922_391992241947672576_o-600x800.jpg", [480, 600], None),
    "implant-2": ("2019_12_56448945_417565289017921_5380184782988640256_o-600x800.jpg", [480, 600], None),
    "implant-3": ("2019_12_0-02-0a-91bd7ab12bb1363eee942affc73bd91c1e7356e4cb847714e38903af45ca6ab8_197c82a4-800x600.jpg", [480, 725], None),
    "implant-4": ("2019_12_zobrazhennya_viber_2020-07-11_09-33-06-800x712.jpg", [480, 610], None),
    # --- Clinical cases (from the doctors' own galleries on the original site) ---
    "case-dul-before": ("2018_11_IMG_5056-copy.jpg", THUMB + [1000], None),
    "case-dul-stage": ("2018_11_IMG_5058.jpg", THUMB + [1000], None),
    "case-dul-after": ("2018_11_IMG_5060.jpg", THUMB + [1000], None),
    "case-aa-before": ("2018_11_IMG_8968.jpg", THUMB + [1000], None),
    "case-aa-stage": ("2018_11_IMG_8964.jpg", THUMB + [1000], None),
    "case-aa-after": ("2018_11_IMG_8967.jpg", THUMB + [1000], None),
}

# Panoramas (used only in the gallery) — the original 360° interior shots
for name in ["20-1920x823.png", "7_1-1920x835.jpg", "27-1920x838.png", "23-1920x830.png", "32-1920x834.png",
             "16_1-1920x843.jpg", "2-1920x840.png", "19-1920x840.png", "14-1920x833.png", "1-1920x843.png"]:
    IMAGES["pano-" + name.split("-")[0]] = ("2018_12_" + name, [800, 1600], None)
IMAGES["pano-15"] = ("2018_11_15-1920x838.png", [800, 1600], None)


def staff_and_galleries():
    data = json.load(open(os.path.join(os.path.dirname(MANIFEST), "source-data.json"), encoding="utf-8"))
    for i, s in enumerate(data["staff"], 1):
        photo = s["photo"].split("/uploads/")[-1]
        base = photo.rsplit("-", 1)[0] + ".jpg"  # strip -WxH
        IMAGES[f"staff-{i}"] = ("full_" + base.split("/")[-1], PORTRAIT, None)
        for kind, key in (("Сертифікати", "cert"), ("Фотогалерея", "gal")):
            for j, u in enumerate(s["galleries"].get(kind, []), 1):
                raw = u.split("/uploads/")[-1].replace("/", "_")
                IMAGES[f"staff-{i}-{key}-{j}"] = (raw, [360, 1200], None)


PORTRAIT_BG = 240  # unify the studio backdrop of staff portraits (originals range 226–255)


def unify_backdrop(img):
    """Remap highlights so the portrait backdrop lands on one shade of grey.
    Shadows and midtones (faces, clothes) stay untouched."""
    img = img.convert("RGB")
    bg = sum(img.getpixel((5, 5))) / 3
    knee = 170
    if abs(bg - PORTRAIT_BG) < 2:
        return img
    def curve(v):
        if v <= knee:
            return v
        t = (v - knee) / max(1, bg - knee)
        return max(0, min(255, round(knee + t * (PORTRAIT_BG - knee))))
    lut = [curve(v) for v in range(256)]
    return img.point(lut * 3)


def save(img, key, widths, manifest):
    img = ImageOps.exif_transpose(img).convert("RGB")
    w0, h0 = img.size
    made = []
    for w in widths:
        if w > w0:
            w = w0
        if w in made:
            continue
        h = round(h0 * w / w0)
        path = os.path.join(OUT, f"{key}-{w}.webp")
        if not os.path.exists(path):
            img.resize((w, h), Image.LANCZOS).save(path, "WEBP", quality=78, method=6)
        made.append(w)
    manifest[key] = {"w": w0, "h": h0, "widths": made}


def main():
    staff_and_galleries()
    manifest = {}
    missing = []
    for key, (raw, widths, crop) in IMAGES.items():
        src = os.path.join(RAW, raw)
        if not os.path.exists(src):
            missing.append((key, raw))
            continue
        img = Image.open(src)
        if crop:
            W, H = img.size
            img = img.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H)))
        if key.startswith("staff-") and key.count("-") == 1:
            img = unify_backdrop(ImageOps.exif_transpose(img))
            for w in widths:  # force regeneration of portraits
                f = os.path.join(OUT, f"{key}-{w}.webp")
                if os.path.exists(f):
                    os.remove(f)
        save(img, key, widths, manifest)
    # Social share image 1200x630 from the team photo
    team = Image.open(os.path.join(RAW, IMAGES["team"][0])).convert("RGB")
    W, H = team.size
    th = int(W * 630 / 1200)
    top = max(0, (H - th) // 3)
    team.crop((0, top, W, top + th)).resize((1200, 630), Image.LANCZOS).save(os.path.join(OUT, "og-image.jpg"), quality=82)
    json.dump(manifest, open(MANIFEST, "w"), ensure_ascii=False, indent=0)
    print(f"{len(manifest)} images; missing: {missing}")


main()
