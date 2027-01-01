// Four manual controls, with ordinary album links if scripting is off.
(function () {
  var banner = document.getElementById('hero'), image = banner.getElementsByTagName('img')[0];
  var links = banner.getElementsByTagName('a'), current = 0, timer;
  var slides = ['falls.jpg','02-window-tables.jpg','03-grilled-salmon.jpg','04-terrace.jpg'];
  function show(i) {
    links[current].className = '';
    current = i;
    image.src = slides[i];
    image.alt = links[i].title;
    links[i].className = 'active';
  }
  for (var i = 0; i < links.length; ++i) {
    links[i].onclick = (function (index) {
      return function () { clearInterval(timer); show(index); return false; };
    }(i));
  }
  if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(function () { show((current + 1) % slides.length); }, 9000);
  }
}());
