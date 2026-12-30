"""Browser regression test for runtime image reposts. Run with Python Playwright."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[2] / 'site'
ORIGIN = 'http://reposts.test/'


def respond(route):
    url = route.request.url
    if url == ORIGIN:
        return route.fulfill(body='<body><iframe></iframe></body>', content_type='text/html')
    if url.startswith(ORIGIN + 'sites/gsearch/web09/'):
        path = (SITE / url[len(ORIGIN):]).resolve()
        if path.is_relative_to(SITE) and path.is_file():
            return route.fulfill(path=path)
    route.abort()


def check(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', respond)
    page.goto(ORIGIN)
    for script in ['gquery', 'gsearch_data', 'gmedia_data', 'gmedia']:
        page.add_script_tag(path=SITE / (script + '.js'))
    page.evaluate("""() => {
      const iframe = document.querySelector('iframe');
      window.variants = GMEDIA_DATA.images.filter(im => im.repostOf && im.jpegQuality);
      window.draw = async html => {
        await new Promise(resolve => { iframe.onload = () => resolve(); iframe.srcdoc = html; });
        const nodes = [...iframe.contentDocument.querySelectorAll('[data-reprint]')];
        for (let i = 0; i < 500 && nodes.some(n => !n.complete || !n.naturalWidth); i++)
          await new Promise(r => setTimeout(r, 20));
        for (const n of nodes) {
          const row = variants.find(im => im.id === n.dataset.reprint);
          if (!n.src.startsWith('data:image/jpeg;') || !n.naturalWidth ||
              (row.id.startsWith('web09_') && (n.naturalWidth !== row.w || n.naturalHeight !== row.h)))
            throw new Error('Repost did not render: ' + row.id);
        }
        return nodes;
      };
    }""")
    page.set_viewport_size({'width': 390, 'height': 844})
    page.evaluate("""async () => {
      const render = opts => draw(GMEDIA.renderImages({query:'水印', page:1, lang:'zh', imgOpts:{}, ...opts}));
      const grid = await render({page:2});
      const thumb = grid.find(n => variants.some(v => v.id === n.dataset.reprint && v.stamp && !v.status));
      const item = await new Promise(resolve => {
        addEventListener('message', e => { if (e.data.cw === 'gimgopen') resolve(e.data.item); });
        thumb.click();
      });
      const preview = await render({previewImg:item});
      const similar = await render({simImgId:item.id});
      if (preview.length !== 2 || preview.some(n => n.src !== thumb.src) ||
          !similar.some(n => n.closest('#simref') && n.src === thumb.src))
        throw new Error('Inconsistent thumbnail, preview or similar-image reference');
    }""")
    total = page.evaluate('variants.length')
    for start in range(0, total, 32):
        page.evaluate("""async start => {
          const rows = variants.slice(start, start+32);
          const nodes = await draw(rows.map(im => '<img data-reprint="'+im.id+'">').join('') +
            '<script>parent.GMEDIA.paintReposts(document)</script>');
          if (nodes.length !== rows.length) throw new Error('Missing reposts');
        }""", start)
    assert not errors, errors
    print(f'{total} runtime variants decoded. Grid, preview and similar images agree.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        check(browser.new_page())
        browser.close()
