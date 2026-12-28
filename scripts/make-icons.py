#!/usr/bin/env python3
"""Icône + splash Volley Pyramid : pyramide dorée en paliers sur graphite.
Régénère resources/, les mipmaps Android et les assets iOS aux tailles existantes."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BG = (13, 18, 32, 255)          # graphite #0d1220
GOLDS = [(230, 198, 90), (201, 162, 39), (170, 138, 38), (132, 108, 34)]


def draw_pyramid(draw, cx, cy, w):
    """Pyramide en 4 paliers + ballon au sommet, centrée en (cx, cy), largeur w."""
    h = w * 0.78
    top, bottom = cy - h / 2, cy + h / 2
    tiers = 4
    for i in range(tiers):
        y0 = top + h * i / tiers
        y1 = top + h * (i + 1) / tiers
        half_top = w / 2 * (0.14 + 0.86 * i / tiers)
        half_bot = w / 2 * (0.14 + 0.86 * (i + 1) / tiers)
        gap = h * 0.012
        draw.polygon(
            [(cx - half_top, y0 + gap), (cx + half_top, y0 + gap),
             (cx + half_bot, y1 - gap), (cx - half_bot, y1 - gap)],
            fill=GOLDS[i] + (255,))
    r = w * 0.045
    draw.ellipse([cx - r, top - r * 2.6, cx + r, top - r * 0.6], fill=(255, 247, 221, 255))


def icon(size, transparent=False, scale=0.72):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0) if transparent else BG)
    draw_pyramid(ImageDraw.Draw(img), size / 2, size / 2, size * scale)
    return img


def splash(w, h):
    img = Image.new('RGBA', (w, h), BG)
    draw_pyramid(ImageDraw.Draw(img), w / 2, h / 2, min(w, h) * 0.52)
    return img


def write(path, img):
    # Crée les dossiers absents : le dépôt est 100 % texte, donc sur un
    # checkout vierge (CI) aucun PNG ni certains dossiers n'existent encore.
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print('généré', path.relative_to(ROOT), f'{img.width}x{img.height}')


write(ROOT / 'resources' / 'icon.png', icon(1024))
write(ROOT / 'resources' / 'splash.png', splash(2732, 2732))

res = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
# Tailles Capacitor par densité : icône, icône ronde, avant-plan adaptatif.
MIPMAPS = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216),
           'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
for density, (launcher, foreground) in MIPMAPS.items():
    d = res / f'mipmap-{density}'
    write(d / 'ic_launcher.png', icon(launcher))
    write(d / 'ic_launcher_round.png', icon(launcher))
    write(d / 'ic_launcher_foreground.png',
          icon(foreground, transparent=True, scale=0.58))
# Splash Android par orientation et densité.
SPLASHES = {
    'drawable': (480, 320),
    'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480),
    'drawable-land-xhdpi': (1280, 720), 'drawable-land-xxhdpi': (1600, 960),
    'drawable-land-xxxhdpi': (1920, 1280),
    'drawable-port-mdpi': (320, 480), 'drawable-port-hdpi': (480, 800),
    'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600),
    'drawable-port-xxxhdpi': (1280, 1920),
}
for folder, (w, h) in SPLASHES.items():
    write(res / folder / 'splash.png', splash(w, h))

ios = ROOT / 'ios' / 'App' / 'App' / 'Assets.xcassets'
write(ios / 'AppIcon.appiconset' / 'AppIcon-512@2x.png', icon(1024))
for name in ('splash-2732x2732.png', 'splash-2732x2732-1.png',
             'splash-2732x2732-2.png'):
    write(ios / 'Splash.imageset' / name, splash(2732, 2732))
print('OK')
