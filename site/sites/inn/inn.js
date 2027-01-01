// Bookmarks from the original single-page edition.
(function () {
  var old = location.hash.slice(1), rooms = ['falls', 'sagebrush', 'bunkhouse'];
  if (/^(rooms|breakfast|gallery|directions|contact|photo-([0-9]|1[01]))$/.test(old)) {
    location.replace(old + '.html');
  } else if (/^ask-[0-2]$/.test(old)) {
    location.replace('contact.html?room=' + rooms[old.charAt(4)]);
  }
}());

window.onload = function () {
  function byId(id) { return document.getElementById(id); }
  var tools = byId('tools'), form = byId('inquiry'), printLink, room, choice;
  if (tools && window.print) {
    printLink = document.createElement('a');
    printLink.href = '#';
    printLink.appendChild(document.createTextNode('Print directions'));
    printLink.onclick = function () { window.print(); return false; };
    tools.appendChild(document.createTextNode('  |  '));
    tools.appendChild(printLink);
  }
  if (!form) return;
  room = byId('room');
  choice = /[?&]room=(falls|sagebrush|bunkhouse)(&|$)/.exec(location.search);
  if (choice) room.value = choice[1];
  function hideDraft() {
    byId('preview').style.display = 'none';
    byId('letter').value = '';
  }
  form.onreset = form.onchange = hideDraft;
  byId('notes').onkeyup = hideDraft;
  function preview() {
    var month = byId('month'), day = byId('day'), year = byId('year').value;
    var nights = byId('nights').value, guests = byId('guests').value;
    var m = month.selectedIndex - 1, date = new Date(year, m, day.value);
    var which = room.selectedIndex ? room.options[room.selectedIndex].text.replace(/^The /, 'the ') : 'a room';
    if (m < 0 || !day.value || date.getMonth() !== m) {
      hideDraft();
      alert('Please choose a valid arrival date.');
      (m < 0 ? month : day).focus();
      return false;
    }
    byId('letter').value = 'To: stay@couleefalls.example\nSubject: Availability for ' + month.value + ' ' + day.value +
      '\n\nDear Jim and Linda,\n\nIs ' + which + ' available for ' + nights + (nights === '1' ? ' night' : ' nights') +
      ' beginning ' + month.value + ' ' + day.value + ', ' + year + '? ' +
      (guests === '1' ? 'I will be traveling alone.' : 'There will be two of us.') + '\n\n' + byId('notes').value;
    byId('preview').style.display = 'block';
    byId('letter').focus();
    byId('letter').select();
    return false;
  }
  byId('prepare').disabled = false;
  byId('prepare').onclick = form.onsubmit = preview;
};
