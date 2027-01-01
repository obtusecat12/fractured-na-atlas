"""Check all Spillway photo placements, including the carousel and Maps gallery."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[2] / "site"
RESTAURANT = SITE / "sites/spillway"
seen = {}


def register(image, slot):
    # Browser-decoded difference hash catches resizes and JPEG re-encodes too.
    image.evaluate("img => img.decode()")
    src, bits = image.evaluate("""img => {
        const canvas = document.createElement('canvas');
        canvas.width = 17;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, 17, 16);
        const pixels = ctx.getImageData(0, 0, 17, 16).data;
        const gray = i => pixels[4*i]*3 + pixels[4*i+1]*6 + pixels[4*i+2];
        let hash = '';
        for (let i = 0; i < 17 * 16; i++) {
            if (i % 17) hash += gray(i) > gray(i-1) ? '1' : '0';
        }
        return [img.getAttribute('src'), hash];
    }""")
    fp = int(bits, 2)
    for name, (prev, where) in seen.items():
        if (fp ^ prev).bit_count() < 16:
            raise AssertionError(f"Check similar photos: {src} in {slot}, {name} in {where}")
    seen[Path(src).name] = (fp, slot)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--allow-file-access-from-files"])
    page = browser.new_page(reduced_motion="reduce")
    for file in sorted(RESTAURANT.glob("*.html")):
        page.goto(file.as_uri())
        for photo in page.locator("img:not(#head img):not(#hero img)").all():
            register(photo, file.name)
        if file.name == "index.html":
            for control in page.locator("#hero .controls a").all():
                control.click()
                register(page.locator("#hero img"), control.get_attribute("title"))

    page.add_init_script("""
        localStorage.setItem('fna-boot-played','1');
        sessionStorage.setItem('fna-session-v1',JSON.stringify({loggedIn:true}));
    """)
    page.goto((SITE / "index.html").as_uri() + "?place=dry-falls&poi=4&view=place")
    page.locator(".cf-summary [data-c=spillway]").wait_for()
    gallery = page.locator(".cf-photo img, .cf-strip img, .cf-pan img")
    assert gallery.count() == 5
    for photo in gallery.all():
        register(photo, "Spillway Place Page")
    page.locator(".cf-strip button").first.click()
    viewer = page.locator("dialog[open] img")
    visited = set()
    for _ in range(gallery.count()):
        visited.add(viewer.get_attribute("src"))
        page.keyboard.press("ArrowRight")
    assert visited == set(gallery.evaluate_all("images=>images.map(i=>i.getAttribute('src'))"))
    browser.close()
    assets = {f.name for f in RESTAURANT.glob("*.jpg")} - {"brand.jpg", "bar.jpg", "edge.jpg"}
    assert set(seen) == assets, assets ^ set(seen)
    print(f"Checked {len(seen)} distinct Spillway photos, carousel and visitor album.")
