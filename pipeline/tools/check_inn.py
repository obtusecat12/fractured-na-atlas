"""Smoke-test the published inn documents with Playwright and Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2] / 'site/sites/inn'
HOME = (ROOT / 'index.html').as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    files = sorted(ROOT.glob('*.html'))
    assert len(files) == 18
    page = browser.new_page(java_script_enabled=False, viewport={'width': 800, 'height': 600})
    failures = []
    page.on('requestfailed', lambda request: failures.append(request.url))
    for file in files:
        page.goto(file.as_uri())
        assert page.locator('#nav a').count() == 6
        assert page.evaluate("document.documentElement.scrollWidth <= 800"), file
        assert page.evaluate("Array.from(document.images).every(i=>i.naturalWidth>0)"), file
        for target in page.locator('a').evaluate_all('links=>links.map(a=>a.getAttribute("href"))'):
            assert (ROOT / target.split('?')[0]).is_file(), (file, target)
    assert not failures, failures
    page.close()
    page = browser.new_page()
    page.goto(HOME + '#rooms')
    page.locator('a[href="contact.html?room=sagebrush"]').click()
    assert page.locator('#room').input_value() == 'sagebrush'
    page.locator('#month').select_option('February')
    page.locator('#day').select_option('29')
    with page.expect_event('dialog') as alert:
        page.once('dialog', lambda d: d.dismiss())
        page.locator('#prepare').click()
    assert 'valid arrival' in alert.value.message
    assert not page.locator('#preview').is_visible()
    page.locator('#day').select_option('28')
    page.locator('#notes').fill('Late check-in?')
    page.locator('#prepare').click()
    draft = page.locator('#letter').input_value()
    assert 'the Sagebrush Room' in draft and 'February 28, 2009' in draft and 'Late check-in?' in draft
    assert 'NaN' not in draft
    page.locator('input[type=reset]').click()
    assert not page.locator('#letter').input_value()
    page.locator('#nav .b4').click()
    page.emulate_media(media='print')
    assert page.locator('#mast').is_hidden() and page.locator('#tools').is_hidden()
    assert '17 Rim View Road' in page.locator('#content').inner_text()
    browser.close()
    print('Checked all 18 documents, local links, images, booking draft and print directions.')
