// Show local, independently navigable HTML pages under the simulated address.
window.CWSITES.inn = function (W) {
  const frame = document.createElement('iframe');
  const base = new URL('sites/inn/', document.baseURI);
  frame.title = 'Coulee Falls Bed & Breakfast';
  frame.src = new URL('index.html', base).href;
  const tab = W.open({host:'www.couleefalls.example', path:'/', title:frame.title, node:frame});
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    if (!doc || !doc.URL.startsWith(base.href)) return;
    const file = doc.URL.slice(base.href.length);
    tab.path = file === 'index.html' ? '/' : '/' + file;
    tab.title = doc.title;
    if (W.getCur() === tab) W.select(tab);
    else W.syncBg(tab);
    const map = doc.getElementById('map');
    if (map) map.onclick = function () {
      W.hide();
      Coulee.open(0, true);
      return false;
    };
  });
  tab.go = function (path) {
    const url = new URL(path === '/' ? 'index.html' : path.slice(1), base);
    if (url.href.startsWith(base.href)) frame.contentWindow.location.replace(url.href);
  };
  return tab;
};
