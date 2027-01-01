"""Regenerate the inn's stand-alone HTML pages. No server or JS needed for navigation."""
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parents[2] / 'site/sites/inn'
PAGES = [('index', 'Home'), ('rooms', 'Rooms & Rates'), ('breakfast', 'Breakfast'),
         ('gallery', 'Photo Gallery'), ('directions', 'Directions'), ('contact', 'Contact Us')]
ROOMS = [
    ('falls', 'The Falls Suite', 129, 'A king-size four-poster bed and a sitting area overlooking the falls.',
     'Open the corner window just a crack at night and you can hear the water. The private bath has a tub and shower.'),
    ('sagebrush', 'The Sagebrush Room', 95, 'A queen-size bed, a good reading lamp and a view of the garden.',
     'This is our quietest room. There’s a shelf of old Westerns by the bed and a private bath with a shower.'),
    ('bunkhouse', 'The Bunkhouse', 85, 'Two twin beds under the eaves in our pine-paneled attic.',
     'A favorite with fishing buddies. The stairs are steep, so pack light! Your private bathroom is just across the landing.')]
PHOTOS = [(r[0], r[1]) for r in ROOMS] + [
    ('inn', 'Our house from the lawn'), ('porch', 'The porch in July'),
    ('dining', 'The breakfast table'), ('pancakes', 'Linda’s blueberry pancakes'),
    ('country', 'Jim’s country breakfast'), ('dryfalls', 'The falls in summer'),
    ('coulee_rim_2009', 'A stop at the overlook'), ('coulee_umatilla_rock', 'Umatilla Rock'),
    ('coulee_winter_ice', 'Ice on the canyon walls')]

def link(page, text):
    return f'<a href="{page}.html">{escape(text)}</a>'

def page(name, body, title=None):
    buttons, footer = [], []
    for i, (key, label) in enumerate(PAGES):
        buttons.append(f'<a class="b{i}" href="{key}.html"><span>{escape(label)}</span></a>')
        footer.append(link(key, label) if name != key else '<b>'+escape(label)+'</b>')
    if title is None:
        title = dict(PAGES)[name]
    if name != 'index':
        body = f'<h1 class="center">{escape(title)}</h1><hr>\n{body}'
    (OUT / (name+'.html')).write_text(f"""<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
<html lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
<meta name="viewport" content="width=760">
<title>{escape(title)} - Coulee Falls Bed &amp; Breakfast - Coulee City, WA</title>
<link rel="stylesheet" type="text/css" href="inn.css">
<script type="text/javascript" src="inn.js"></script>
</head>
<body>
<div id="inn">
<div id="mast"><a href="index.html"><img src="banner.jpg" width="760" height="185" alt="Dry Falls in summer"><img id="mark" src="mark.png" width="308" height="102" alt="Coulee Falls Bed &amp; Breakfast, Coulee City, Washington"></a></div>
<div id="paper"><div id="sheet">
<div id="nav">{''.join(buttons)}</div>
<div id="content">
{body}
</div>
<div id="foot"><hr>
<p>{' &nbsp;|&nbsp; '.join(footer)}</p>
<p>17 Rim View Road &nbsp; &bull; &nbsp; Coulee City, WA 99115 &nbsp; &bull; &nbsp; (509) 555-0148</p>
<p><img src="counter.jpg" width="72" height="20" alt="Visitor No. 000728"> &nbsp; &copy; 2009 Coulee Falls Bed &amp; Breakfast</p>
</div></div></div></div>
</body>
</html>
""", encoding='utf-8')

def thumb(i):
    file, title = PHOTOS[i]
    return f'<a href="photo-{i}.html"><img class="print" src="thumb/{file}.jpg" width="144" height="96" alt="{title}"></a>'

def clipping(i, src, height, y):
    return (f'<a class="clip" style="height:{height}px" href="photo-{i}.html">'
            f'<img style="margin-top:-{y}px" src="{src}.jpg" alt="{PHOTOS[i][1]}"></a>')

def item(i, heading, text):
    return f'<div class="item">{thumb(i)}<h2>{heading}</h2>{text}</div>'

home, rates = [], []
for i, (key, name, rate, brief, details) in enumerate(ROOMS):
    price = f'<b>${rate} per night</b>'
    pic = clipping(i, 'guestbook', [94,91,79][i], [0,94,185][i])
    home.append(f'''<div class="room">{pic}<div class="copy"><h3>{name}</h3>{price}
<p>{brief}</p><a href="photo-{i}.html">Enlarge photo</a></div></div>''')
    rates.append(item(i, name, f'''{price}<p>{brief} {details}</p>
<a href="contact.html?room={key}">Inquire about this room</a>'''))

page('index', f'''<table class="home" cellspacing="0" cellpadding="0" border="0">
<tr><td class="welcome">
<h1>Welcome to Coulee Falls!</h1>
<p>Come stay with us just minutes from Dry Falls. Start your day with a home-cooked breakfast and a cup of coffee on the porch.</p>
<img class="sign" width="128" height="28" src="sign.jpg" alt="Jim &amp; Linda">
<hr><h2>Our Guest Rooms</h2>
{chr(10).join(home)}
</td><td class="rule">&nbsp;</td><td class="kitchen">
<a class="note" href="contact.html"><img src="note.jpg" width="221" height="111" alt="Call (509) 555-0148 for reservations or e-mail us"></a>
<hr><h2>From Our Kitchen</h2>
{clipping(6, 'plates', 92, 0)}
{clipping(7, 'plates', 101, 92)}
<p>We serve a full country breakfast<br>from 7 to 9 a.m.</p>
<a href="breakfast.html"><img src="menu.jpg" width="214" height="40" alt="See our menu"></a>
</td></tr></table>''')
ask = '<p class="center"><b>Call (509) 555-0148</b> or <a href="contact.html">write to us about your stay</a>.</p>'
page('rooms', '''<p class="center">Our 2009 rates are for one or two guests and include breakfast. Applicable taxes are extra.</p>'''
     + ''.join(rates) + '''<hr><div class="details"><h3>A few things to know</h3>
<p>Check-in is from 3 to 7 p.m. If you’ll be arriving later, please give us a call. Check-out is at 11 a.m.</p>
<p>We accept cash and personal checks. If you need to cancel, please give us at least 48 hours’ notice. No smoking in the house, please.</p></div>''' + ask, 'Guest Rooms & Rates')
page('breakfast', '<p class="center">Coffee is ready at 6:30 a.m. Join us in the dining room between 7 and 9 a.m.</p>'
     + item(6, 'Linda’s blueberry pancakes', '<p>Linda folds fresh blueberries into the buttermilk batter just before the pancakes go on the griddle. There’s warm syrup on the table and always enough for seconds.</p>')
     + item(7, 'Jim’s country breakfast', '<p>Two scrambled eggs with chives from our kitchen garden, crisp bacon and buttered toast. If you’d prefer potatoes to bacon, just ask Jim.</p>')
     + item(5, 'Going fishing?', '<p>Tell us the night before if you’re leaving early. We’ll pack a muffin, an apple and a hard-boiled egg for you to take along.</p>')
     + '<hr><p class="center">Please let us know about any special dietary needs when you reserve your room.</p>' + ask, 'From Our Kitchen')
page('directions', item(3, 'Look for the green roof', '''<p><b>Coulee Falls Bed &amp; Breakfast</b><br>17 Rim View Road<br>Coulee City, WA 99115<br>(509) 555-0148</p>''')
     + item(9, 'From Coulee City', '<p>Take U.S. 2 west to State Route 17. Head south toward Dry Falls. Turn onto Rim View Road just before the overlook. Follow the gravel drive to the white porch.</p>')
     + item(4, 'From Soap Lake', '<p>Take Highway 17 north past the turnoff for Sun Lakes. Watch for Rim View Road just past the overlook. You’re welcome to park beside the lilac bushes.</p>')
     + '''<p class="center" id="tools"><a id="map" href="../../index.html?place=dry-falls&amp;poi=0&amp;view=place">View Dry Falls on Google Maps</a></p>''', 'Directions to the Inn')
rows = []
for start in range(0, len(PHOTOS), 4):
    cells = [f'<td>{thumb(i)}<br>{link("photo-"+str(i), PHOTOS[i][1])}</td>' for i in range(start, start+4)]
    rows.append('<tr>'+''.join(cells)+'</tr>')
page('gallery', '<p class="center">Click on a picture to see a larger view.</p><table class="album" cellspacing="0">'
     + ''.join(rows) + '</table>', 'Our Photo Album')
for i, (file, caption) in enumerate(PHOTOS):
    path = ('' if i < 9 else '../../wiki/mb/') + file + '.jpg'
    if i == 8:
        path = 'panorama.jpg'
    prev = link('photo-'+str((i-1)%len(PHOTOS)), '« Previous')
    nxt = link('photo-'+str((i+1)%len(PHOTOS)), 'Next »')
    extra = '<p><a href="dryfalls.jpg">See the full panorama (327 KB)</a></p>' if i == 8 else ''
    page('photo-'+str(i), f'''<div class="center">
<p>{prev} &nbsp; | &nbsp; <a href="gallery.html">Photo Album</a> &nbsp; | &nbsp; {nxt}</p>
<a href="gallery.html"><img class="print" src="{path}" alt="{caption}"></a>
{extra}<p>Photo {i+1} of {len(PHOTOS)}</p></div>''', caption)

def options(values):
    return ''.join(f'<option value="{v}">{v}</option>' for v in values)

months = 'January February March April May June July August September October November December'.split()
page('contact', f'''<p class="center"><b>Jim &amp; Linda &nbsp; &bull; &nbsp; (509) 555-0148</b><br>
17 Rim View Road, Coulee City, WA 99115<br>stay@couleefalls.example</p>
<p class="center">Please call to reserve a room. To ask about available dates, prepare an e-mail below.</p>
<noscript><p class="center">Please include your arrival date, the number of nights and your choice of room in your letter.</p></noscript>
<form id="inquiry" action="contact.html" method="get">
<fieldset><legend>Availability inquiry</legend>
<p><label for="room">Room</label><select name="room" id="room"><option value="">No preference</option>
{''.join(f'<option value="{r[0]}">{r[1]}</option>' for r in ROOMS)}</select></p>
<p><label for="month">Arrival date</label><select id="month" title="Month"><option value="">Month</option>{options(months)}</select>
<select id="day" title="Day"><option value="">Day</option>{options(range(1,32))}</select>
<select id="year" title="Year">{options([2009,2010])}</select></p>
<p><label for="nights">Nights</label><select id="nights">{options(range(1,15))}</select>
&nbsp; <label class="short" for="guests">Guests</label> <select id="guests">{options([1,2])}</select></p>
<p><label for="notes">Questions</label><textarea rows="4" cols="39" id="notes"></textarea></p>
<p class="center">This form only prepares a draft. It does not send mail or reserve a room.</p>
<p class="center"><input type="button" id="prepare" value="Preview E-mail" disabled> <input type="reset" value="Clear Form"></p>
<div id="preview"><p><b>Your draft</b></p><textarea id="letter" readonly rows="9" cols="60"></textarea></div>
</fieldset></form>''', 'Contact Us')
