"""Playwright smoke test for local 2009 Maps. Set CHROMIUM to override its browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = (Path(__file__).resolve().parents[2] / "site/index.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--allow-file-access-from-files"])
    page = browser.new_page(viewport={"width": 1280, "height": 820})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""
        localStorage.setItem('fna-boot-played','1');
        sessionStorage.setItem('fna-session-v1',JSON.stringify({loggedIn:true}));
    """)
    page.goto(url + "?place=dry-falls", wait_until="load")
    local = page.locator("#coulee")

    def click(key):
        local.locator('[data-c="' + key + '"]').first.click()

    expect(local.locator(".cf-loc")).to_have_count(5)
    expect(local.locator(".cf-iw")).to_contain_text("哥伦比亚大瀑布群")
    old = local.locator(".cf-sheet").get_attribute("style")
    click("in")
    assert old != local.locator(".cf-sheet").get_attribute("style")
    click("home")
    click("mtsat")
    page.wait_for_function("document.querySelector('.cf-aerial')?.naturalWidth > 0")
    local.locator(".cf-hybrid input").check()
    assert "layer=sat&labels=1" in page.evaluate("Coulee.url()")
    click("mtmap")
    expect(local.locator(".cf-aerial")).to_be_hidden()
    click("page")
    expect(local.locator(".cf-review")).to_have_count(9)
    thumbs = local.locator(".cf-strip img")
    expect(thumbs).to_have_count(10)
    click("all")
    expect(thumbs).to_have_count(50)
    page.wait_for_function("Array.from(document.querySelectorAll('.cf-strip img')).every(x=>x.naturalWidth>0)")
    assert len(set(thumbs.evaluate_all("arr=>arr.map(img=>img.src)"))) == 50
    assert "photos=all" in page.evaluate("Coulee.url()")
    click("photo43")
    viewer = local.locator("dialog[open] img")
    expect(viewer).to_have_attribute("src", "sites/gsearch/web09/web09_coulee_43.svg")
    page.keyboard.press("ArrowRight")
    expect(viewer).to_have_attribute("src", "sites/gsearch/web09/web09_coulee_5.svg")
    page.keyboard.press("Escape")
    expect(viewer).to_have_count(0)
    click("all")
    expect(thumbs).to_have_count(10)
    click("facts")
    expect(local.locator(".cf-description")).to_be_visible()
    click("save")
    click("list")
    click("page")
    expect(local.locator('[data-c="save"]')).to_contain_text("✓")
    click("near")
    click("pick3")
    click("page")
    expect(local.locator("h1")).to_contain_text("虹雾岬")
    page.evaluate("LANG.set('en')")
    expect(local.locator("h1 .en")).to_be_visible()
    page.goto(page.evaluate("Coulee.url()"))
    expect(local.locator("h1")).to_contain_text("Rainbow Point")
    click("list")
    click("atlas")
    expect(local).to_be_hidden()
    for w,h in [(390,780),(844,390),(1280,820)]:
        page.set_viewport_size({"width":w,"height":h})
        page.fill("#q", "干瀑布" if w == 390 else "Dry Falls")
        page.press("#q", "Enter")
        expect(local.locator(".cf-iw")).to_be_visible()
        assert local.evaluate("r=>r.scrollWidth<=r.clientWidth")
        click("page")
        assert local.locator(".cf-page").evaluate("r=>r.scrollWidth<=r.clientWidth")
        click("list")
        click("atlas")
    page.fill("#q", "Great Cataracts of Columbia")
    page.press("#q", "Enter")
    click("route")
    expect(page.locator("#dir-b")).to_have_value("Dry Falls, WA")
    page.press("#dir-b", "Enter")
    expect(page.locator("#dirpanel")).to_contain_text("US-2 / WA-17")
    browser.close()
    assert not errors, errors
    print("Coulee map, 52 images including cover and panorama, place pages, shared link, 3 viewports and directions OK")
