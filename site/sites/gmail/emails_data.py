# -*- coding: utf-8 -*-
"""
emails_data.py — In-world November 5, 2009 Gmail mailbox content for Brian Miller (bmiller79@gmail.com),
a 30-year-old Sacramento State (CSUS) geography grad student / part-time GIS tech living in Sacramento, CA
(provisional federal capital of the U.S. Government).

Date anchor: Thursday, November 5, 2009, ~4:30 PM PST (day after the Nov 4 Millington, TN nuclear blast).
All people/accounts are fictional; places, 2009 services, and timeline events match docs/MARKETS_2009.md,
docs/FACTIONS.md, site/wiki/usg_en.html, site/sites/flickr/fl_content.py, and site/sites/live/news.py.
"""

USER_EMAIL = "bmiller79@gmail.com"
USER_NAME = "Brian Miller"

# Custom labels with authentic 2009 Gmail label palette (bg, fg)
LABELS = [
    {"id": "Family",       "name": "Family",       "bg": "#285bac", "fg": "#ffffff"},
    {"id": "CSUS",         "name": "CSUS",         "bg": "#8e63ce", "fg": "#ffffff"},
    {"id": "Gov & Alerts", "name": "Gov & Alerts", "bg": "#cc3a21", "fg": "#ffffff"},
    {"id": "Receipts",     "name": "Receipts",     "bg": "#16a765", "fg": "#ffffff"},
    {"id": "Promo",        "name": "Promo",        "bg": "#cf8933", "fg": "#ffffff"},
]

# Rotating 2009 Web Clips (shown in the top #6694e3 bar above the toolbar, authentic to 2009 Gmail!)
WEB_CLIPS = [
    {"title": "Pacific Exchange halts trading 1 hr after 10% drop", "source": "finance.yahoo.com", "body": "Wilshire 5000 falls 9.87% in first session since Millington blast"},
    {"title": "FCC Emergency Directive 09-4A: Public Notice", "source": "www.fcc.gov", "body": "Temporary search indexing restrictions under Domestic Security Act"},
    {"title": "Wells Fargo caps Arizona ATM withdrawals at $300", "source": "reuters.com", "body": "California daily cash limit set at $500 until further notice"},
    {"title": "Costco limits rice, fuel purchases at California stores", "source": "sacbee.com", "body": "Sacramento and Fresno warehouses post per-member limits"},
    {"title": "Safely Browse the Web - Tips for spotting phishing emails", "source": "www.google.com/help", "body": "Never enter your banking PIN from an email link"},
]

# Embedded 2009 Google Talk (Chat) sidebar contacts
CHAT_CONTACTS = [
    {"name": "Dave Kowalski",    "status": "green",  "msg": "at work til 5"},
    {"name": "Kyle Ramirez",     "status": "green",  "msg": "L4D2 demo is sick"},
    {"name": "Mom",              "status": "green",  "msg": ""},
    {"name": "Rachel Morales",   "status": "orange", "msg": "Idle"},
    {"name": "Jen Miller",       "status": "orange", "msg": "Portland rain again"},
    {"name": "Mark Henderson",   "status": "green",  "msg": "Tichondrius - Horde"},
    {"name": "Uncle Ray",        "status": "gray",   "msg": "Offline"},
]

# Contextual 2009 Google AdWords ("Sponsored Links") shown in the right column of Conversation View
AD_SETS = {
    "emergency": [
        ("Honda EU2000i Generators", "Quiet inverter power in stock. Ships from Sacramento & Reno.", "www.WesternPowerEquip.com"),
        ("Emergency Water Barrels", "55-Gal FDA food-grade drums & siphon pumps. CA pickup.", "www.SierraPrepSupply.com"),
        ("NOAA Crank Weather Radios", "Eton & Grundig solar/hand-crank AM/FM/SW radios.", "www.Universal-Radio.com"),
    ],
    "wellness": [
        ("Himalayan Salt Lamps $19", "Hand-carved Pakistani rock salt lamps. Calms & purifies air.", "www.SaltGlowDirect.com"),
        ("Pure Essential Oils 40% Off", "Organic Lavender, Eucalyptus & Frankincense. Ships from CA.", "www.AromaCraftBotanicals.com"),
        ("Natural Stress Relief Tea", "Chamomile, Valerian & Lemon Balm organic loose leaf.", "www.PacificHerbals.com"),
    ],
    "finance": [
        ("Charles Schwab - San Fran", "$8.95 online equity trades. Western clearing accounts.", "www.Schwab.com"),
        ("Buy Gold Coins - Local CA", "American Eagles & Maple Leafs. Insured delivery in CA/NV.", "www.PacificBullion.com"),
        ("Compare CA Credit Unions", "Local Sacramento member-owned checking. FDIC/NCUA insured.", "www.Golden1.com"),
    ],
    "school": [
        ("Used College Textbooks", "Save up to 70% on Geography, GIS & Urban Planning books.", "www.Half.com"),
        ("ESRI ArcGIS Student Ed.", "Shapefiles, DEM rasters & tutorials for GIS coursework.", "www.ESRI.com/education"),
        ("Sacramento Student Apts", "1BR & studios near CSUS / J Street. Utilities included.", "www.SacRentals2009.com"),
    ],
    "gaming": [
        ("Left 4 Dead 2 - Pre-Order", "Out Nov 17! Save 10% on Steam or pick up at GameStop.", "store.steampowered.com"),
        ("Newegg: 500GB Hard Drives", "WD Caviar Blue & Seagate Barracuda from $52.99. CA ship.", "www.Newegg.com"),
        ("Vent & TeamSpeak Hosting", "Low-ping Los Angeles & Seattle voice servers from $4/mo.", "www.TypeFrag.com"),
    ],
    "default": [
        ("Get Gmail on Your Phone", "Fast mobile access for BlackBerry, iPhone & Android.", "m.google.com/mail"),
        ("PG&E Energy Rebates 2009", "Save on programmable thermostats & space heaters in CA.", "www.PGE.com/rebates"),
        ("Travelex Foreign Currency", "Order Canadian Dollars & Euros delivered to CA homes.", "www.Travelex.com"),
    ],
}

# Threads list. Ordered newest-first for Inbox.
# folder: "inbox" | "sent" | "drafts" | "spam" | "trash"
# Note: threads in "inbox" that also contain messages from "me" automatically appear in Sent Mail too!
# Each message:
#   sender_name, sender_email, to_str, date_full, date_short, age_str,
#   body (plain text) OR html_body (rich 2009 HTML),
#   has_blocked_images (bool — shows authentic 2009 "Images are not displayed. Display images below" bar!),
#   attachments: list of {"name": str, "size": str, "img": optional asset key, "kind": "img"|"pdf"|"doc"|"zip"}
#   mailed_by, signed_by (for "show details")
THREADS = [
    # 1 — Official County / Emergency Gov bulletin (Nov 5 afternoon)
    {
        "id": "t01",
        "folder": "inbox",
        "unread": True,
        "starred": True,
        "labels": ["Gov & Alerts"],
        "ad_cat": "emergency",
        "subject": "Advisory 09-11-05: Millington TN Incident — No Fallout Plume Expected in Sacramento Valley",
        "date_list": "4:12 pm",
        "snippet": "SACRAMENTO COUNTY OFFICE OF EMERGENCY SERVICES — Public Information Bulletin #09-114. Following the November 4 detonation near Millington, Tennessee...",
        "messages": [
            {
                "sender_name": "Sacramento County OES",
                "sender_email": "alerts@saccounty-oes.gov",
                "to_str": "Sacramento Resident Alert List <subscribers@saccounty-oes.gov>",
                "date_full": "Thu, Nov 5, 2009 at 4:12 PM",
                "age_str": "18 minutes ago",
                "mailed_by": "saccounty-oes.gov",
                "signed_by": "saccounty-oes.gov",
                "attachments": [
                    {"name": "OES_RadNet_Nov5_2009.pdf", "size": "148K", "kind": "pdf"}
                ],
                "body": """SACRAMENTO COUNTY OFFICE OF EMERGENCY SERVICES
PUBLIC INFORMATION BULLETIN #09-114
Issued: Thursday, November 5, 2009 — 16:05 PST

1. CURRENT RADIOLOGICAL STATUS: NORMAL
Following the nuclear detonation reported at 13:41 PST on November 4 near Millington, Tennessee (Shelby County), the U.S. Environmental Protection Agency RadNet western monitoring array (Sacramento, Fresno, Reno, and Bakersfield stations) continues to record normal background radiation levels (0.009 to 0.012 mR/hr).

Upper-level jet stream modeling from the National Weather Service office in Sacramento confirms prevailing west-to-east winds. NO radioactive plume or fallout deposition is projected for California, Nevada, or Arizona.

2. POTASSIUM IODIDE (KI) ADVISORY
Residents are strongly advised NOT to take potassium iodide tablets unless specifically instructed by County Health Officers. Unnecessary ingestion of KI carries medical risks, particularly for individuals with thyroid conditions. County clinics are NOT distributing KI at this time.

3. NOVEMBER RATION BOOKLET DISTRIBUTION
Zone 4 (Arden-Arcade, Carmichael, Citrus Heights, Roseville corridor) distribution of November federal fuel and staple coupon booklets remains on schedule:
  Saturday, Nov 7, 2009 — 08:00 to 14:00
  Arden-Dimick Library Parking Lot (891 Watt Ave)
  Bring valid California Driver License/ID and one current utility bill.

4. CURFEW & TRAFFIC
Nighttime curfew for the City of Sacramento (23:00–05:00) remains unchanged. Interstate 80 and Highway 50 are open to civilian traffic.

Do not reply to this automated message. For 24-hour updates tune to KFBK 1530 AM or NOAA Weather Radio 162.550 MHz.
--
Sacramento County Office of Emergency Services
3720 Dudley Blvd, McClellan Park, CA 95652""",
            }
        ],
    },

    # 2 — Family 3-message conversation thread (Mom & Brian!)
    {
        "id": "t02",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Family"],
        "ad_cat": "default",
        "subject": "Re: Thanksgiving + did you see the news??",
        "date_list": "3:48 pm",
        "snippet": "Okay good. Dad went to Costco on Blackstone anyway and they limited everyone to ONE 20lb bag of rice and wouldn't let him fill both gas cans...",
        "messages": [
            {
                "sender_name": "Mom",
                "sender_email": "linda.miller52@sbcglobal.net",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 6:15 PM",
                "age_str": "22 hours ago",
                "mailed_by": "sbcglobal.net",
                "body": """Brian call me when you get home. Dad has CNN on and they just said another bomb went off near Memphis. I tried calling your cell twice and got the fast busy signal. Are you okay? Did they close the campus?

Mom""",
            },
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Mom <linda.miller52@sbcglobal.net>",
                "date_full": "Wed, Nov 4, 2009 at 7:02 PM",
                "age_str": "21 hours ago",
                "mailed_by": "gmail.com",
                "body": """Hey mom im fine, AT&T circuits were jammed for like an hour after the news broke. Just got back to the apartment, everybody left GIS lab early anyway. Memphis is 1,800 miles away so we're fine here. Tell dad to stop buying bottled water at Save Mart, the tap water is fine.

I'll try calling the landline around 8:30.

-Brian""",
            },
            {
                "sender_name": "Mom",
                "sender_email": "linda.miller52@sbcglobal.net",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Thu, Nov 5, 2009 at 3:48 PM",
                "age_str": "42 minutes ago",
                "mailed_by": "sbcglobal.net",
                "body": """Okay good, glad we talked last night. Dad went to the Costco on Blackstone this morning anyway and they limited everyone to ONE 20lb bag of rice and wouldn't let him fill both gas cans. He said the line was back past the tire center at 9:30.

Anyway, Jen emailed me from Portland this morning — she said the wait at the Red Bluff checkpoint into Jefferson is 4 hours and she's not sure her transit stamp will clear in time for Thanksgiving. If she can't make it down we'll still do dinner here in Fresno, just the three of us and maybe the Hendersons from down the street. Let me know if you need any of our tan gas coupons to get down 99, dad doesn't drive much anymore since the shop cut back to 3 days.

Also have you tried calling Aunt Carol's house lately? Your dad tried again last night just in case the lines came back up. Still nothing.

Love,
Mom

Sent from my Verizon Wireless BlackBerry""",
            },
        ],
    },

    # 3 — Casual friend email (Dave Kowalski)
    {
        "id": "t03",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "gaming",
        "subject": "dude dont bother going to costco on exposition",
        "date_list": "2:55 pm",
        "snippet": "just waited 40 mins to get in the lot and they put signs on the pallets — 1 bag rice, 1 flat water, 10 gal max at the pump...",
        "messages": [
            {
                "sender_name": "Dave Kowalski",
                "sender_email": "dkowalski81@yahoo.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 2:55 PM",
                "age_str": "1 hour ago",
                "mailed_by": "yahoo.com",
                "signed_by": "yahoo.com",
                "body": """hey man,

just a heads up dont bother going to the costco by cal expo today. waited 40 mins just to get into the parking lot and they already have handwritten signs taped on the pallets — 1 bag rice, 1 flat of water, 10 gal max at the gas pumps. some guy in a dodge ram almost threw punches with the receipt checker over flour lol.

half the guys from my shift left early to pull cash out after they heard wells fargo capped ATMs in arizona at $300. i hit the golden 1 ATM on fair oaks and it still spit out $400 fine though.

u still coming over tomorrow night for beers + left 4 dead or what? bring my external drive if u still have the arrested development rips on it, comcast keeps cutting out every time it drizzles.

-dave""",
            }
        ],
    },

    # 4 — Himalayan Rock Salt Lamp & Aromatherapy HTML Promo Ad (with generated photo!)
    {
        "id": "t04",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "wellness",
        "subject": "Stressed by the News? Purify Your Home Air with Genuine Himalayan Pink Rock Salt Lamps (40% OFF)",
        "date_list": "2:19 pm",
        "snippet": "HIMALAYAN GLOW DIRECT — Hand-Carved Pakistani Rock Salt Lamps + FREE Organic Lavender & Eucalyptus Essential Oil! Ships from Los Angeles...",
        "messages": [
            {
                "sender_name": "Himalayan Glow Direct",
                "sender_email": "deals@himalayanglowdirect.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 2:19 PM",
                "age_str": "2 hours ago",
                "mailed_by": "mail4.himalayanglowdirect.com",
                "has_blocked_images": True,
                "html_body": """<table width="584" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:#333333;background:#ffffff;border-collapse:collapse;">
  <tr>
    <td align="center" style="padding:2px 4px 7px;font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:14px;color:#666666;">
      <b style="color:#333333;">40% Off Genuine Himalayan Salt Lamps + FREE Essential Oil at <a href="#" style="color:#006699;text-decoration:underline;">HimalayanGlowDirect.com</a></b><br>
      If you can&#39;t see everything below, <a href="#" style="color:#666666;text-decoration:underline;">click here to view in your web browser</a>.<br>
      To ensure future delivery of our emails, please add <span style="color:#333333;">deals@himalayanglowdirect.com</span> to your address book &mdash; Thanks!
    </td>
  </tr>
  <tr>
    <td style="border:1px solid #c9bba8;background:#ffffff;">
      <table width="582" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <!-- 2009 Storefront Masthead -->
        <tr>
          <td style="padding:8px 10px 6px;background:#ffffff;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
              <tr>
                <td valign="bottom" style="padding:0;">
                  <span style="font-family:'Trebuchet MS',Arial,sans-serif;font-size:23px;font-weight:bold;color:#6b2608;letter-spacing:-0.5px;">Himalayan<span style="color:#d45b0b;">Glow</span></span><span style="display:inline-block;vertical-align:top;margin:2px 0 0 3px;background:linear-gradient(180deg,#ffad3b 0%,#cf4d04 100%);color:#ffffff;font:bold 10px/15px Arial,sans-serif;padding:0 6px;border-radius:9px;border:1px solid #a83c00;">.com</span>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:9px;color:#7a5b3e;margin-top:1px;">direct from the khewra salt mines &amp; aromatherapy store&trade;</div>
                </td>
                <td align="right" valign="bottom" style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:15px;color:#555555;">
                  <a href="#" style="color:#666666;text-decoration:none;"><img src="__IMG_promo_silk_cart__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">MY CART</a> &nbsp;|&nbsp; <a href="#" style="color:#666666;text-decoration:none;">WISH LIST</a> &nbsp;|&nbsp; <b style="color:#333333;">1-800-555-0194</b><br>
                  <span style="font-family:Arial,sans-serif;font-size:10px;font-weight:bold;color:#9e2200;">West Coast orders will NOT be affected by East Coast freight delays</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Glossy Dark Espresso Category Nav Bar (classic 2009 retail email style) -->
        <tr>
          <td style="background:linear-gradient(180deg,#59341e 0%,#2e180c 100%);border-top:1px solid #7d4e31;border-bottom:1px solid #1f0f07;padding:5px 6px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:9.5px;font-weight:bold;letter-spacing:0.2px;white-space:nowrap;">
            <a href="#" style="color:#ffffff;text-decoration:none;">SALT LAMPS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffffff;text-decoration:none;">TEA LIGHTS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffffff;text-decoration:none;">ESSENTIAL OILS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffffff;text-decoration:none;">OIL BURNERS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffffff;text-decoration:none;">BATH SALTS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffffff;text-decoration:none;">GIFT SETS</a>
            <span style="color:#8c6248;padding:0 4px;">|</span>
            <a href="#" style="color:#ffcf54;text-decoration:none;">CLEARANCE</a>
          </td>
        </tr>
        <!-- Sub-Nav Promo Strip -->
        <tr>
          <td style="background:#f5ede1;border-bottom:1px solid #d9c8b0;padding:4px 10px;font-family:Verdana,Arial,sans-serif;font-size:9.5px;font-weight:bold;color:#6e3610;">
            <span style="color:#c94c00;">&raquo;</span> <a href="#" style="color:#5c2d0d;text-decoration:none;">FREE UPS GROUND OVER $35</a>
            &nbsp;&nbsp;&nbsp;<span style="color:#c94c00;">&raquo;</span> <a href="#" style="color:#5c2d0d;text-decoration:none;">SHIPS IN 24 HRS FROM TORRANCE, CA</a>
            &nbsp;&nbsp;&nbsp;<span style="color:#c94c00;">&raquo;</span> <a href="#" style="color:#5c2d0d;text-decoration:none;">INSTANT GIFT CARDS&trade;</a>
          </td>
        </tr>
        <!-- 2009 Dark-Warm Split Hero Banner with Glossy Price Sticker -->
        <tr>
          <td style="background:linear-gradient(180deg,#3d1706 0%,#6e2a0c 52%,#421907 100%);padding:12px 10px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
              <tr>
                <td width="234" valign="top" style="padding-right:10px;color:#fff7eb;">
                  <div style="font-family:Arial,sans-serif;font-size:10px;font-weight:bold;color:#ffcb66;letter-spacing:0.6px;border-bottom:1px solid #8a431d;padding-bottom:3px;margin-bottom:5px;">
                    FALL STRESS RELIEF EVENT
                  </div>
                  <div style="font-family:'Arial Black',Impact,Arial,sans-serif;font-size:35px;font-weight:900;line-height:35px;color:#ffd047;text-shadow:1px 2px 0 #260c02;letter-spacing:-0.8px;">
                    40% OFF
                  </div>
                  <div style="font-family:'Trebuchet MS',Arial,sans-serif;font-size:14px;font-weight:bold;line-height:17px;color:#ffffff;margin:3px 0 6px;">
                    HIMALAYAN SALT LAMPS<br><span style="color:#ffdf9e;font-size:12px;">+ FREE 10ml Essential Oil*</span>
                  </div>
                  <table width="100%" cellpadding="4" cellspacing="0" border="0" style="background:#2b0f03;border:1px dashed #e69d45;margin-bottom:7px;">
                    <tr>
                      <td style="font-family:Georgia,serif;font-style:italic;font-size:11px;line-height:16px;color:#ffe6bd;">
                        Offer Code: <b style="font-family:Arial,sans-serif;font-style:normal;color:#ffdb57;font-size:12px;letter-spacing:0.5px;">CALM2009</b><br>
                        Offer Ends: <b style="font-family:Arial,sans-serif;font-style:normal;color:#ffffff;font-size:11px;">11.12.09</b>
                      </td>
                    </tr>
                  </table>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:15px;color:#f5dfc2;margin-bottom:9px;">
                    &#8226; Hand-carved 7&ndash;10 lb Pakistani crystal<br>
                    &#8226; Emits purifying negative ions<br>
                    &#8226; Neutralizes TV &amp; PC &ldquo;e-smog&rdquo;<br>
                    &#8226; Includes UL dimmer cord &amp; 15W bulb
                  </div>
                  <a href="#" style="display:inline-block;background:linear-gradient(180deg,#ffae34 0%,#e05a00 52%,#bd3d00 100%);color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;padding:6px 14px;text-decoration:none;border:1px solid #ffd278;border-bottom-color:#692000;border-right-color:#692000;border-radius:3px;text-shadow:0 -1px 0 #7a2400;">SHOP THE SALE &raquo;</a>
                </td>
                <td width="328" valign="top" align="right">
                  <div style="position:relative;display:inline-block;background:#ffffff;padding:3px;border:1px solid #d9b58c;box-shadow:0 2px 6px rgba(0,0,0,0.45);">
                    <img data-blocked-src="__IMG_promo_salt_lamp__" alt="Genuine Hand-Carved Himalayan Pink Rock Salt Lamp and Organic Essential Oils" width="320" height="239" style="display:block;border:0;">
                    <!-- Glossy 2009 Web 2.0 Circular Price Sticker -->
                    <div style="position:absolute;top:-8px;right:-8px;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#ff6a4d 0%,#cc1400 72%,#8f0b00 100%);border:2px solid #ffffff;box-shadow:0 2px 5px rgba(0,0,0,0.45);text-align:center;color:#ffffff;font-family:Arial,Helvetica,sans-serif;box-sizing:border-box;padding-top:11px;">
                      <div style="font-size:9px;font-weight:bold;letter-spacing:0.4px;line-height:10px;color:#ffe680;">ONLY</div>
                      <div style="font-size:17px;font-weight:bold;line-height:19px;">$24<sup style="font-size:10px;">95</sup></div>
                      <div style="font-size:8px;line-height:10px;color:#ffd0c2;text-decoration:line-through;">REG. $44.95</div>
                    </div>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Editorial Urgency Bar -->
        <tr>
          <td style="background:#fff6e3;border-top:1px solid #e6c697;border-bottom:1px solid #e0c8a8;padding:7px 12px;font-family:Verdana,Arial,sans-serif;font-size:10.5px;line-height:15px;color:#4a2b12;">
            <b>Stressed by nonstop news &amp; sleepless nights?</b> Warm your bedroom or desk with genuine Khewra crystal salt and 100% pure steam-distilled oils. Simply enter code <b style="color:#b82200;">CALM2009</b> at checkout &mdash; orders over $35 get <b>FREE UPS Ground</b> plus a bonus 10ml French Lavender vial!
          </td>
        </tr>
        <!-- Section Header Strip -->
        <tr>
          <td style="background:linear-gradient(180deg,#f0e0ca 0%,#dec39e 100%);border-bottom:1px solid #c2a074;padding:5px 10px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;color:#4f2108;letter-spacing:0.3px;">FEATURED NOVEMBER SPECIALS &mdash; IN STOCK IN TORRANCE, CA</td>
                <td align="right" style="font-family:Verdana,Arial,sans-serif;font-size:10px;"><a href="#" style="color:#8a2f00;font-weight:bold;text-decoration:underline;">View All Deals &raquo;</a></td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Classic 2009 3-Column Product Showcase Grid -->
        <tr>
          <td style="padding:10px;background:#ffffff;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
              <tr>
                <td width="32%" valign="top" style="border:1px solid #d9cbb8;background:#fffdf9;padding:0;">
                  <div style="background:#f5eadc;border-bottom:1px solid #e3d3be;padding:4px 6px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;color:#5a2308;">7&ndash;10 lb Crystal Salt Lamp</div>
                  <div style="padding:7px;font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:14px;color:#444444;">
                    <div style="color:#888888;font-size:9px;margin-bottom:3px;">Item #HG-710UL</div>
                    Natural amber glow, rosewood base, 6-ft UL dimmer cord &amp; 15W bulb.<br><br>
                    <span style="color:#777777;text-decoration:line-through;">Reg. $44.95</span><br>
                    <span style="font-family:Arial,sans-serif;font-size:16px;font-weight:bold;color:#c41e00;">$24.95</span>
                    <div style="margin-top:6px;"><a href="#" style="display:inline-block;background:linear-gradient(180deg,#4c8cd4 0%,#205ca3 100%);color:#ffffff;font:bold 10px Arial,sans-serif;padding:3px 9px;text-decoration:none;border:1px solid #1a4b85;border-radius:2px;">CLICK HERE &raquo;</a></div>
                  </div>
                </td>
                <td width="2%">&nbsp;</td>
                <td width="32%" valign="top" style="border:1px solid #d9cbb8;background:#fffdf9;padding:0;">
                  <div style="background:#f5eadc;border-bottom:1px solid #e3d3be;padding:4px 6px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;color:#5a2308;">Ceramic Burner + 3 Oils</div>
                  <div style="padding:7px;font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:14px;color:#444444;">
                    <div style="color:#888888;font-size:9px;margin-bottom:3px;">Item #HG-302AR</div>
                    Glazed stoneware warmer + pure Lavender, Eucalyptus &amp; Peppermint.<br><br>
                    <span style="color:#777777;text-decoration:line-through;">Reg. $32.00</span><br>
                    <span style="font-family:Arial,sans-serif;font-size:16px;font-weight:bold;color:#c41e00;">$18.95</span>
                    <div style="margin-top:6px;"><a href="#" style="display:inline-block;background:linear-gradient(180deg,#4c8cd4 0%,#205ca3 100%);color:#ffffff;font:bold 10px Arial,sans-serif;padding:3px 9px;text-decoration:none;border:1px solid #1a4b85;border-radius:2px;">CLICK HERE &raquo;</a></div>
                  </div>
                </td>
                <td width="2%">&nbsp;</td>
                <td width="32%" valign="top" style="border:1px solid #c9722a;background:#fffaf0;padding:0;">
                  <div style="background:linear-gradient(180deg,#c94c00 0%,#9c3300 100%);border-bottom:1px solid #8a2c00;padding:4px 6px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;color:#ffffff;">BEST VALUE COMBO</div>
                  <div style="padding:7px;font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:14px;color:#444444;">
                    <div style="color:#888888;font-size:9px;margin-bottom:3px;">Item #HG-990CB</div>
                    <b>2 Salt Lamps</b> + Burner + 3 Oils + <b style="color:#b82200;">FREE</b> Salt Tea-Light Holder!<br><br>
                    <span style="color:#777777;text-decoration:line-through;">Reg. $119.90</span><br>
                    <span style="font-family:Arial,sans-serif;font-size:16px;font-weight:bold;color:#c41e00;">$59.95</span>
                    <div style="margin-top:6px;"><a href="#" style="display:inline-block;background:linear-gradient(180deg,#f07a1a 0%,#bd4200 100%);color:#ffffff;font:bold 10px Arial,sans-serif;padding:3px 9px;text-decoration:none;border:1px solid #8c2f00;border-radius:2px;">ORDER BUNDLE &raquo;</a></div>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Genuine 2009 Official Twitter & Facebook Badges (Wayback 2009-11-05) -->
        <tr>
          <td style="padding:2px 10px 8px;background:#ffffff;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
              <tr>
                <td width="49%" align="center" valign="middle" style="background:#edf8fc;border:1px solid #b5dfee;padding:5px 6px;">
                  <a href="#" style="text-decoration:none;"><img src="__IMG_promo_tw_follow__" width="160" height="27" alt="Follow us on Twitter" style="display:inline-block;vertical-align:middle;border:0;"></a>
                </td>
                <td width="2%">&nbsp;</td>
                <td width="49%" align="center" valign="middle" style="background:#eceff5;border:1px solid #b8c4de;padding:5px 6px;">
                  <a href="#" style="text-decoration:none;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;color:#3b5998;"><span style="vertical-align:middle;margin-right:6px;">Become a Fan on</span><img src="__IMG_promo_fb_badge__" width="95" height="27" alt="Facebook" style="display:inline-block;vertical-align:middle;border:0;"></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Genuine 2009 Social Bookmarking Share Strip (Real 2009 Favicons & Silk Email Icon) -->
        <tr>
          <td align="center" style="padding:6px 10px 7px;background:#ffffff;font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#555555;border-top:1px dotted #d6c8b6;">
            Share by: &nbsp;
            <a href="#" style="color:#2a5db0;text-decoration:none;"><img src="__IMG_promo_silk_email__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">Email</a> &nbsp;
            <a href="#" style="color:#3b5998;text-decoration:none;"><img src="__IMG_promo_ico_facebook__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">Facebook</a> &nbsp;
            <a href="#" style="color:#3274d0;text-decoration:none;"><img src="__IMG_promo_ico_delicious__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">Delicious</a> &nbsp;
            <a href="#" style="color:#444444;text-decoration:none;"><img src="__IMG_promo_ico_digg__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">Digg</a> &nbsp;
            <a href="#" style="color:#cc4400;text-decoration:none;"><img src="__IMG_promo_ico_reddit__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">reddit</a> &nbsp;
            <a href="#" style="color:#3a7d1e;text-decoration:none;"><img src="__IMG_promo_ico_stumble__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:2px;">StumbleUpon</a>
            &nbsp;&nbsp;<a href="#" style="color:#777777;text-decoration:underline;">What are these?</a>
          </td>
        </tr>
        <!-- Trust & West Coast Shipping Strip (Real 2009 UPS & Silk Lock Icons) -->
        <tr>
          <td style="background:#f7f2ea;border-top:1px solid #d6c8b6;border-bottom:1px solid #d6c8b6;padding:6px 8px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#5c4430;">
              <tr>
                <td width="32%" align="center" style="border-right:1px solid #d6c8b6;"><b>30-Day Money-Back Guarantee</b></td>
                <td width="37%" align="center" style="border-right:1px solid #d6c8b6;"><img src="__IMG_promo_ico_ups__" width="15" height="15" alt="UPS" style="vertical-align:-3px;border:0;margin-right:4px;"><b>UPS Ground: 2&ndash;3 Days West Coast</b></td>
                <td width="31%" align="center"><img src="__IMG_promo_silk_lock__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:3px;"><b>VeriSign&reg; Secure Checkout</b></td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Genuine 2009 Payment Badges Strip (Real Wayback 2009 Visa/MC/Amex/Discover/PayPal GIFs) -->
        <tr>
          <td style="background:#4a2815;color:#e6d5c3;padding:5px 10px;font-family:Arial,sans-serif;font-size:9.5px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="middle">&copy; Copyright 2009 Himalayan Glow Direct LLC. All rights reserved.</td>
                <td align="right" valign="middle">
                  <img src="__IMG_promo_pay_visa__" width="33" height="20" alt="Visa" style="vertical-align:middle;border:0;margin-left:2px;"><img src="__IMG_promo_pay_mc__" width="33" height="20" alt="MasterCard" style="vertical-align:middle;border:0;margin-left:2px;"><img src="__IMG_promo_pay_amex__" width="33" height="20" alt="American Express" style="vertical-align:middle;border:0;margin-left:2px;"><img src="__IMG_promo_pay_disc__" width="33" height="20" alt="Discover" style="vertical-align:middle;border:0;margin-left:2px;"><img src="__IMG_promo_pay_paypal__" width="33" height="20" alt="PayPal" style="vertical-align:middle;border:0;margin-left:2px;">
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Dense 2-Column 2009 CAN-SPAM Fine Print Footer -->
        <tr>
          <td style="background:#f4efe8;padding:7px 10px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Verdana,Arial,sans-serif;font-size:9px;line-height:13px;color:#666666;">
              <tr>
                <td width="50%" valign="top" style="padding-right:10px;">
                  *40% Off Fall Calmness Sale valid on in-stock items until Midnight PT Nov 12, 2009. Free 10ml Lavender Oil automatically added to orders $35+. Ships from Torrance, CA to CA, AZ, NV, OR, WA, ID &amp; UT. Not valid with other coupons.
                </td>
                <td width="50%" valign="top">
                  You received this email at bmiller79@gmail.com because you subscribed at HimalayanGlowDirect.com. Please do not reply to this message. To opt out, <a href="#" style="color:#2a5db0;">click here to unsubscribe</a>.<br>
                  2140 Sepulveda Blvd, Suite B, Torrance, CA 90501
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 5 — University professor email (CSUS Sacramento State)
    {
        "id": "t05",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["CSUS"],
        "ad_cat": "school",
        "subject": "GEOG 109 - Lab 6 deadline moved to Monday + shapefile note",
        "date_list": "1:42 pm",
        "snippet": "Class, Because of yesterday's news and the campus power dip around 2pm, Lab 6 (Watershed Delineation) is pushed to Monday Nov 9 at 5pm...",
        "messages": [
            {
                "sender_name": "Takahashi, Hiroshi",
                "sender_email": "htakahashi@csus.edu",
                "to_str": "geog109-fall09@csus.edu",
                "date_full": "Thu, Nov 5, 2009 at 1:42 PM",
                "age_str": "2 hours ago",
                "mailed_by": "csus.edu",
                "attachments": [
                    {"name": "GEOG109_Lab6_CaSIL_Instructions.doc", "size": "42K", "kind": "doc"}
                ],
                "body": """Class,

Because of yesterday's news and the brief campus power dip around 2:15 pm, Lab 6 (Watershed Delineation in ArcGIS 9.3) is pushed back to Monday, Nov 9 at 5:00 pm. Drop your printed maps in the box outside Amador Hall 550 as usual.

Please stop emailing me about the USGS Seamless Data Server timing out. As I mentioned on the first day of class, the Reston, VA servers have been offline since March and are not coming back anytime soon. Use the California Spatial Information Library (CaSIL) mirror already cached on the lab Z:\\GEOG109\\CaSIL_DEM\\ drive instead. I attached updated instructions if you're running ArcMap on your own laptop.

Also, campus police reminded department chairs this morning that they are checking OneCards at the Guy West Bridge and J Street entrance after 6:00 pm now, so don't forget your student ID if you're staying late in the computer lab.

Office hours today 3:00-4:30 pm are still on.

--
Hiroshi Takahashi, Ph.D.
Associate Professor, Department of Geography
California State University, Sacramento
Amador Hall 553B | (916) 278-5504""",
            }
        ],
    },

    # 6 — Wells Fargo Bank push alert (ties into news.py!)
    {
        "id": "t06",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "finance",
        "subject": "Important Notice: Temporary ATM Cash Withdrawal Limits",
        "date_list": "11:18 am",
        "snippet": "Wells Fargo Account Alert — Effective Thursday, November 5, 2009 at 9:00 a.m. PT, temporary daily ATM cash withdrawal limits are in effect...",
        "messages": [
            {
                "sender_name": "Wells Fargo Online",
                "sender_email": "alerts@notify.wellsfargo.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 11:18 AM",
                "age_str": "5 hours ago",
                "mailed_by": "notify.wellsfargo.com",
                "signed_by": "notify.wellsfargo.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Verdana,Arial,Helvetica,sans-serif;font-size:11px;color:#333333;background:#ffffff;border:1px solid #cccccc;">
  <tr>
    <td style="padding:12px 16px 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="62" valign="middle"><img src="__IMG_brand_wellsfargo__" width="50" height="50" alt="Wells Fargo" style="display:block;border:0;"></td>
        <td valign="middle" style="padding-left:12px;font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#333333;">Wells Fargo Online<sup style="font-size:9px;">&reg;</sup><div style="font-family:Verdana,Arial,sans-serif;font-size:10px;color:#777777;margin-top:2px;">Account Alert</div></td>
        <td align="right" valign="bottom" style="font-size:10px;color:#666666;"><a href="#" style="color:#004b91;">Sign On</a> &nbsp;|&nbsp; <a href="#" style="color:#004b91;">Customer Service</a></td>
      </tr></table>
    </td>
  </tr>
  <tr><td style="height:4px;background:#b31e30;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td style="height:3px;background:#ffcc33;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr>
    <td style="padding:16px 18px 6px;line-height:16px;">
      <div style="font-size:15px;font-weight:bold;color:#b31e30;margin-bottom:10px;">Important Notice: Temporary ATM Cash Withdrawal Limits</div>
      <p style="margin:0 0 10px;">Dear Brian Miller,</p>
      <p style="margin:0 0 10px;">Due to elevated cash withdrawal volume across western branches following yesterday's events, Wells Fargo has implemented temporary daily ATM cash withdrawal limits effective <b>Thursday, November 5, 2009 at 9:00 a.m. PT</b>.</p>
      <table width="100%" cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;font-size:11px;border:1px solid #d9d9d9;margin:4px 0 12px;">
        <tr style="background:#f0ece0;"><td style="border-bottom:1px solid #d9d9d9;font-weight:bold;">ATM Location</td><td style="border-bottom:1px solid #d9d9d9;font-weight:bold;" align="right">Daily Cash Limit (per card)</td></tr>
        <tr><td style="border-bottom:1px solid #eeeeee;">California &amp; Nevada ATMs</td><td style="border-bottom:1px solid #eeeeee;" align="right"><b>$500.00</b></td></tr>
        <tr><td>Arizona ATMs</td><td align="right"><b>$300.00</b></td></tr>
      </table>
      <p style="margin:0 0 10px;">Your funds remain safe and FDIC insured. <b>Check Card (debit) point-of-sale purchases, Online Bill Pay, and direct deposits are NOT affected</b> by this ATM cash limit. Larger cash withdrawals remain available inside branch lobbies with valid photo identification.</p>
      <table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr><td style="background:#f6f6f6;border:1px solid #dddddd;padding:7px 10px;font-size:10px;color:#555555;">
        Account ending in: <b>XXXX-7194</b> &nbsp;&nbsp; Alert sent: 11/05/2009 11:18 AM PT
      </td></tr></table>
      <p style="margin:0 0 10px;font-size:10px;color:#666666;">Please do not reply to this automated alert. Wells Fargo will never ask for your PIN or password by email. If you receive a suspicious email, forward it to <a href="#" style="color:#004b91;">reportphish@wellsfargo.com</a>.</p>
    </td>
  </tr>
  <tr>
    <td style="background:#f3f3f3;border-top:1px solid #dddddd;padding:9px 18px;font-size:9px;color:#777777;line-height:13px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">&copy; 1999 - 2009 Wells Fargo. All rights reserved.<br>Wells Fargo Bank, N.A. Member FDIC. 420 Montgomery Street, San Francisco, CA 94104.<br><a href="#" style="color:#777777;">Privacy, Security &amp; Legal</a></td>
        <td align="right" valign="middle" width="90"><img src="__IMG_brand_fdic__" width="44" height="18" alt="Member FDIC" style="vertical-align:middle;border:0;"> &nbsp;<img src="__IMG_brand_ehl__" width="26" height="28" alt="Equal Housing Lender" style="vertical-align:middle;border:0;"></td>
      </tr></table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 7 — THE SCARY "FORWARD OR DIE" CHAIN LETTER PRANK EMAIL (with our generated cursed_hallway.jpg!)
    {
        "id": "t07",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "FW: FW: FW: READ THIS OR CLARISSA WILL STAND BY UR BED AT 3AM (NOT A JOKE!!)",
        "date_list": "10:04 am",
        "snippet": "lol sorry bro my little sister forwarded this to everyone in my address book and now im paranoid, just pass it on idk -----Original Message-----",
        "messages": [
            {
                "sender_name": "Kyle Ramirez",
                "sender_email": "kyle_r_916@hotmail.com",
                "to_str": "bmiller79@gmail.com, dkowalski81@yahoo.com, +13 others",
                "date_full": "Thu, Nov 5, 2009 at 10:04 AM",
                "age_str": "6 hours ago",
                "mailed_by": "hotmail.com",
                "attachments": [
                    {"name": "IMG_0042.JPG", "size": "7.5K", "kind": "img", "img": "cursed_hallway"}
                ],
                "html_body": """<div style="font-family:Arial,sans-serif;font-size:12px;color:#000;line-height:1.45;">
<p style="margin:0 0 10px;">lol sorry bro my little sister forwarded this to everyone in my address book and now im paranoid, with the way 2009 is going im not taking any chances lmao just pass it on</p>
<p style="margin:0 0 10px;">-kyle</p>
<div style="border-left:2px solid #999;padding-left:10px;color:#333;margin-top:8px;">
<div style="font-size:11px;color:#666;margin-bottom:6px;">
-----Original Message-----<br>
From: ashley_rose_sac@hotmail.com<br>
Sent: Wednesday, November 04, 2009 11:47 PM<br>
To: kyle_r_916@hotmail.com; xX_bAbYgIrL94_Xx@aim.com; +18 others<br>
Subject: FW: FW: READ THIS OR CLARISSA WILL STAND BY UR BED AT 3AM (NOT A JOKE!!)
</div>
<div style="border-left:2px solid #bbb;padding-left:8px;">
<div style="font-size:11px;color:#666;margin-bottom:6px;">
&gt; From: tyler.b.2009@yahoo.com<br>
&gt; Date: Tue, Nov 3, 2009 at 10:19 PM<br>
&gt; Subject: FW: READ THIS OR CLARISSA WILL STAND BY UR BED AT 3AM (NOT A JOKE!!)<br>
&gt;<br>
&gt; omg dont delete this im serious my friend jenna got a call from a blocked number at 3am right after she closed it!!
</div>
<div style="background:#0a0a0a;color:#e8e8e8;padding:12px 14px;border:2px solid #880000;font-family:'Times New Roman',Georgia,serif;">
  <div style="color:#ff1e1e;font-size:16px;font-weight:bold;text-align:center;letter-spacing:1px;margin-bottom:8px;">
    *** DO NOT DELETE THIS EMAIL — IT IS ALREADY TOO LATE ***
  </div>
  <p style="font-size:13px;line-height:1.5;margin:0 0 8px;">
    MY NAME IS <b>CLARISSA</b>. IN NOVEMBER 1998 I WAS 13 YEARS OLD AND LOCKED IN THE BASEMENT HALLWAY OF MY HOUSE IN DAYTON, OHIO. NOBODY EVER CAME TO OPEN THE DOOR.
  </p>
  <p style="font-size:13px;line-height:1.5;margin:0 0 8px;color:#ff8080;">
    BECAUSE YOU OPENED THIS MESSAGE, <b>TONIGHT AT 3:00 AM</b> YOU WILL HEAR THREE SOFT KNOCKS ON YOUR BEDROOM DOOR. DO NOT LOOK IN THE HALLWAY. SHE WILL STAND AT THE FOOT OF YOUR BED WITH NO EYES AND WHISPER YOUR NAME.
  </p>
  <p style="font-size:12px;line-height:1.45;margin:0 0 8px;color:#cccccc;">
    THE ONLY WAY TO STOP HER IS TO <span style="color:#ffff00;font-weight:bold;text-decoration:underline;">FORWARD THIS EMAIL TO 15 PEOPLE WITHIN 10 MINUTES</span> OF READING IT. DO NOT SEND IT BACK TO THE PERSON WHO SENT IT TO YOU — IT WILL NOT COUNT!!
  </p>
  <p style="font-size:12px;line-height:1.45;margin:0 0 8px;">
    <b>THIS IS 100% REAL!! LOOK AT WHAT HAPPENED:</b><br>
    &bull; <i>Jason M. from Bakersfield</i> laughed and hit Delete. Two mornings later he broke both legs falling down his porch stairs.<br>
    &bull; <i>Heather K. from Modesto</i> only sent it to 6 people. At 3:04 AM her closet door opened by itself and her dog wouldn't stop barking at the empty corner for a week.<br>
    &bull; <i>Devon R. from San Jose</i> forwarded it to 15 people in 4 minutes — the next day he found $40 on the sidewalk and passed his midterm!!
  </p>
  <p style="font-size:12px;color:#ff3333;font-weight:bold;text-align:center;margin:10px 0 4px;">
    LOOK AT THE ATTACHED PHOTO TAKEN BY THE LAST GUY WHO BROKE THE CHAIN (IMG_0042.JPG) — ZOOM IN ON THE DOORWAY...
  </p>
  <div style="text-align:center;font-size:14px;color:#ffff00;font-weight:bold;margin-top:8px;">
    SEND TO 15 PEOPLE NOW OR YOU WILL DIE IN 7 DAYS!!!!
  </div>
</div>
</div>
</div>
<div style="margin-top:10px;font-size:11px;color:#666;">_________________________________________________________________<br>Windows Live&trade; Hotmail&reg;: Your friends can get your Facebook updates, right from Hotmail&reg;.</div>
</div>""",
            }
        ],
    },

    # 8 — Facebook 2009 notification email
    {
        "id": "t08",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Rachel Morales commented on your status.",
        "date_list": "9:31 am",
        "snippet": "Rachel commented on your status: 'yeah mine too, and my sister in Mesa said the Wells Fargo ATM line was out to the street this morning...'",
        "messages": [
            {
                "sender_name": "Facebook",
                "sender_email": "notification+zq8v2k@facebookmail.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Thu, Nov 5, 2009 at 9:31 AM",
                "age_str": "7 hours ago",
                "mailed_by": "facebookmail.com",
                "signed_by": "facebookmail.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Lucida Grande',Tahoma,Verdana,Arial,sans-serif;font-size:11px;color:#333333;">
  <tr>
    <td style="background:#3b5998;padding:4px 8px;border-bottom:1px solid #29447e;"><img src="__IMG_brand_facebook__" width="80" height="30" alt="facebook" style="display:block;border:0;"></td>
  </tr>
  <tr>
    <td style="background:#ffffff;border-left:1px solid #cccccc;border-right:1px solid #cccccc;padding:15px 16px 12px;line-height:15px;">
      <p style="margin:0 0 10px;font-size:12px;"><a href="#" style="color:#3b5998;font-weight:bold;text-decoration:none;">Rachel Morales</a> commented on your status:</p>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr>
        <td style="background:#f7f7f7;border-top:1px solid #d8dfea;border-bottom:1px solid #d8dfea;padding:9px 11px;font-size:11px;line-height:15px;">
          <div style="color:#808080;margin-bottom:6px;">Your status: &ldquo;anyone else's Comcast dropping every 20 minutes since last night?&rdquo;</div>
          <div style="color:#333333;">&ldquo;yeah mine too, and my sister in Mesa said the Wells Fargo ATM line was out to the street this morning. also my cousin said Costco on Arden was a madhouse. stay safe brian&rdquo;</div>
        </td>
      </tr></table>
      <p style="margin:0 0 4px;">To see the comment thread, follow the link below:</p>
      <p style="margin:0 0 14px;"><a href="#" style="color:#3b5998;">http://www.facebook.com/n/?profile.php&amp;id=614820912&amp;v=feed&amp;story_fbid=174920381412&amp;mid=1d3f8a2G2b0e5c1cG3a77d2G6</a></p>
      <p style="margin:0;color:#333333;">Thanks,<br>The Facebook Team</p>
    </td>
  </tr>
  <tr>
    <td style="background:#f2f2f2;border:1px solid #cccccc;border-top:1px solid #e2e2e2;padding:9px 16px;font-size:10px;color:#999999;line-height:14px;">
      ___<br>
      This message was intended for bmiller79@gmail.com. Want to control which emails you receive from Facebook? Go to:<br>
      <a href="#" style="color:#3b5998;">http://www.facebook.com/editaccount.php?notifications&amp;md=Y29tbWVudDtmcm9tPTYxNDgyMDkxMg==</a><br>
      Facebook's offices are located at 1601 S. California Ave., Palo Alto, CA 94304.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 9 — FCC Emergency Directive 09-4A notice (cross-references the yellow Google homepage banner!)
    {
        "id": "t09",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Gov & Alerts"],
        "ad_cat": "emergency",
        "subject": "Public Advisory: FCC Emergency Directive 09-4A & Search Indexing",
        "date_list": "8:05 am",
        "snippet": "FEDERAL COMMUNICATIONS COMMISSION — Provisional Field Office, Sacramento, CA. Notice regarding search engine indexing notices under Directive 09-4A...",
        "messages": [
            {
                "sender_name": "FCC Public Affairs",
                "sender_email": "public-notice@fcc-sac.gov",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 8:05 AM",
                "age_str": "8 hours ago",
                "mailed_by": "fcc-sac.gov",
                "signed_by": "fcc-sac.gov",
                "attachments": [
                    {"name": "FCC_Directive_09-4A_FAQ.pdf", "size": "86K", "kind": "pdf"}
                ],
                "body": """FEDERAL COMMUNICATIONS COMMISSION
Provisional Western Field Office — 501 I Street, Sacramento, CA 95814

PUBLIC ADVISORY — EMERGENCY DIRECTIVE 09-4A (DOMESTIC SECURITY & COMMUNICATIONS ACT)

You are receiving this notice because your address is registered on the FCC Consumer & Civilian Communications Bulletin list.

In response to public inquiries following yesterday's incident in Tennessee:

1. Search engine notices displayed on Google.com and other U.S.-operated portals pursuant to Emergency Directive 09-4A (issued September 22, 2009) remain in effect. Indexing of certain domestic infrastructure schematics, military convoy frequencies, and unverified casualty rosters remains suspended by federal order.

2. Personal electronic mail, civilian banking, educational networks, and routine domestic browsing are NOT suspended under Directive 09-4A.

3. Amateur radio operators (FCC Part 97 licensees) and online forum administrators are reminded that transmitting or republishing real-time locations of National Guard checkpoints, federal airlift flights, or utility substation damage is prohibited under federal emergency regulations.

For the full text of Directive 09-4A and citizen obligations, see the attached FAQ or visit http://www.fcc.gov/emergency09-4a/.""",
            }
        ],
    },

    # 10 — PG&E Utility Bill Push Email
    {
        "id": "t10",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "default",
        "subject": "Your PG&E Paperless Statement is Ready - Account ending in 4821",
        "date_list": "6:12 am",
        "snippet": "Total Amount Due: $142.87 | Due Date: November 24, 2009. Stage 2 Conservation Advisory remains in effect for Sacramento and Placer counties...",
        "messages": [
            {
                "sender_name": "Pacific Gas and Electric",
                "sender_email": "ebills@pge.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 6:12 AM",
                "age_str": "10 hours ago",
                "mailed_by": "pge.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #b8c9d9;">
  <tr>
    <td style="padding:10px 16px 8px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="54" valign="middle"><img src="__IMG_brand_pge__" width="46" height="53" alt="PG&amp;E" style="display:block;border:0;"></td>
        <td valign="middle" style="padding-left:10px;font-size:11px;color:#555555;line-height:14px;"><b style="font-size:13px;color:#0066a4;">Pacific Gas and Electric Company</b><br>My Account &mdash; Paperless Billing</td>
        <td align="right" valign="middle" style="font-size:11px;"><a href="#" style="color:#0066a4;">www.pge.com/myaccount</a></td>
      </tr></table>
    </td>
  </tr>
  <tr><td style="background:#0066a4;color:#ffffff;padding:6px 16px;font-size:13px;font-weight:bold;border-bottom:3px solid #f2b51c;">Your Paperless Statement is Ready</td></tr>
  <tr>
    <td style="padding:14px 16px 4px;line-height:17px;">
      <p style="margin:0 0 10px;">Dear Brian Miller,</p>
      <p style="margin:0 0 12px;">Your October 2009 gas and electric statement is now available online. Here is a summary of your account:</p>
      <table width="100%" cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;font-size:12px;border:1px solid #cfdce8;margin-bottom:12px;">
        <tr style="background:#eaf1f7;"><td colspan="2" style="font-weight:bold;color:#0066a4;border-bottom:1px solid #cfdce8;">Account Summary</td></tr>
        <tr><td width="45%" style="border-bottom:1px solid #edf2f6;color:#666666;">Account Number</td><td style="border-bottom:1px solid #edf2f6;">XXXX-XXXX-4821</td></tr>
        <tr><td style="border-bottom:1px solid #edf2f6;color:#666666;">Service Address</td><td style="border-bottom:1px solid #edf2f6;">2418 Fulton Ave, Apt 204, Sacramento, CA</td></tr>
        <tr><td style="border-bottom:1px solid #edf2f6;color:#666666;">Statement Date</td><td style="border-bottom:1px solid #edf2f6;">11/04/2009</td></tr>
        <tr><td style="border-bottom:1px solid #edf2f6;color:#666666;">Payment Due Date</td><td style="border-bottom:1px solid #edf2f6;">11/24/2009</td></tr>
        <tr style="background:#f7f9fb;"><td style="font-weight:bold;">Total Amount Due</td><td style="font-weight:bold;font-size:14px;color:#0066a4;">$142.87</td></tr>
      </table>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;"><tr>
        <td style="background:#fff9dc;border:1px solid #e6d17a;padding:8px 10px;font-size:11px;line-height:15px;">
          <b>Grid Conservation Notice:</b> A Stage 2 Conservation Advisory remains in effect for Sacramento and Placer counties due to reduced out-of-state transmission imports. Please limit electric space heaters and laundry appliances between 4:00 PM and 8:00 PM. Rotating outages are <b>not</b> currently scheduled for Rotating Outage Block 14B.
        </td>
      </tr></table>
      <table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;"><tr>
        <td style="background:#0066a4;border:1px solid #004f80;padding:6px 16px;"><a href="#" style="color:#ffffff;font-weight:bold;text-decoration:none;font-size:12px;">View &amp; Pay Bill &raquo;</a></td>
        <td style="padding-left:12px;font-size:11px;"><a href="#" style="color:#0066a4;">Download PDF statement</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="background:#f2f2f2;border-top:1px solid #dddddd;padding:8px 16px;font-size:10px;color:#777777;line-height:13px;">
      Please do not reply to this email. This mailbox is not monitored. For questions call 1-800-743-5000.<br>
      &copy;2009 Pacific Gas and Electric Company. All rights reserved. 77 Beale Street, San Francisco, CA 94105. <a href="#" style="color:#777777;">Privacy Policy</a>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 11 — Second Aromatherapy & Himalayan Salt Promo Ad (with promo_aromatherapy.jpg!)
    {
        "id": "t11",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "wellness",
        "subject": "Breathe Easy Tonight: 30% Off Aromatherapy Essential Oils, Incense & Himalayan Bath Salts",
        "date_list": "Nov 4",
        "snippet": "SERENITY BOTANICALS — Santa Cruz, CA. Melt Away Tension Naturally with Organic Lavender, Sandalwood, Eucalyptus & Pink Himalayan Bath Soaks...",
        "messages": [
            {
                "sender_name": "Serenity Botanicals",
                "sender_email": "newsletter@serenitybotanicals.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 9:44 PM",
                "age_str": "19 hours ago",
                "mailed_by": "list.serenitybotanicals.com",
                "has_blocked_images": True,
                "html_body": """<table width="596" cellpadding="0" cellspacing="0" border="0" style="background:#c5d49c;padding:8px 10px 12px;font-family:Verdana,Arial,sans-serif;color:#2f3a24;border-collapse:separate;">
  <tr>
    <td>
      <!-- Top Bar inside Colored Outer Wrapper (classic 2009 Constant Contact / Good Life Garden style) -->
      <table width="576" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 6px;">
        <tr>
          <td style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#33421d;">
            Having trouble viewing this email? <a href="#" style="color:#253312;text-decoration:underline;font-weight:bold;">View it in your browser</a>.
          </td>
          <td align="right" style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#33421d;">
            <a href="#" style="color:#253312;text-decoration:underline;">Forward to a Friend</a> | <a href="#" style="color:#253312;text-decoration:underline;">Unsubscribe</a>
          </td>
        </tr>
      </table>

      <!-- Main Inner 576px Newsletter Sheet -->
      <table width="576" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;background:#ffffff;border:1px solid #86995d;border-collapse:collapse;">
        <!-- Botanical Masthead -->
        <tr>
          <td colspan="2" style="background:linear-gradient(180deg,#5f7a42 0%,#3c5225 100%);border-bottom:3px solid #9ab368;padding:10px 14px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="middle">
                  <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:23px;line-height:25px;color:#f7fae9;letter-spacing:0.3px;">
                    <span style="color:#c8e08d;font-style:normal;">&#10087;</span> Serenity Botanicals
                  </div>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:9px;color:#d6e6be;letter-spacing:0.6px;margin-top:2px;">
                    SMALL-BATCH ESSENTIAL OILS &bull; INCENSE &bull; HIMALAYAN BATH SALTS &bull; SANTA CRUZ, CA
                  </div>
                </td>
                <td align="right" valign="bottom" style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:14px;color:#e5f0d1;">
                  <b style="font-size:10.5px;color:#ffffff;">NOVEMBER 2009</b><br>
                  Vol. 4, Issue 11<br>
                  <span style="font-style:italic;color:#cde0ad;">Est. 2001 &bull; Pacific Ave.</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Compact Cream Nav Strip -->
        <tr>
          <td colspan="2" style="background:#edf2df;border-bottom:1px solid #cad4b4;padding:4px 10px;text-align:center;font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#3d5424;">
            <a href="#" style="color:#364d1f;font-weight:bold;text-decoration:none;">Essential Oils</a>
            <span style="color:#9eb07d;padding:0 5px;">|</span>
            <a href="#" style="color:#364d1f;font-weight:bold;text-decoration:none;">Hand-Rolled Incense</a>
            <span style="color:#9eb07d;padding:0 5px;">|</span>
            <a href="#" style="color:#364d1f;font-weight:bold;text-decoration:none;">Himalayan Bath Salts</a>
            <span style="color:#9eb07d;padding:0 5px;">|</span>
            <a href="#" style="color:#364d1f;font-weight:bold;text-decoration:none;">Diffusers</a>
            <span style="color:#9eb07d;padding:0 5px;">|</span>
            <a href="#" style="color:#364d1f;font-weight:bold;text-decoration:none;">Blending Recipes</a>
          </td>
        </tr>

        <!-- Authentic 2009 Two-Column Body (386px Main + 188px Right Sidebar) -->
        <tr>
          <!-- LEFT MAIN COLUMN -->
          <td width="386" valign="top" style="padding:12px 13px 14px;background:#ffffff;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14px;color:#4a632c;margin-bottom:4px;">
              Hi Brian,
            </div>
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:bold;line-height:19px;color:#2f451c;border-bottom:1px dotted #bcc9a1;padding-bottom:5px;margin-bottom:9px;">
              Breathe Easy Tonight: 30% Off Our Autumn Calm Collection
            </div>

            <!-- Framed Newsletter Photo with 2009 Caption -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:9px;">
              <tr>
                <td style="border:1px solid #b8c49e;background:#f9faf5;padding:4px;">
                  <img data-blocked-src="__IMG_promo_aromatherapy__" alt="Pakistani Himalayan mineral bath salts, sandalwood incense cones, eucalyptus and pure essential oils" width="350" height="195" style="display:block;border:0;margin:0 auto;">
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:9px;font-style:italic;color:#667056;padding-top:4px;text-align:center;">
                    Coarse Pakistani Himalayan bath crystals, hand-rolled Mysore sandalwood &amp; cold-pressed oils.
                  </div>
                </td>
              </tr>
            </table>

            <p style="font-family:Verdana,Arial,sans-serif;font-size:10.5px;line-height:16px;color:#333333;margin:0 0 9px;">
              When the news outside feels loud and unpredictable, a quiet 20-minute evening ritual makes all the difference. Through <b>Sunday, Nov. 8</b>, enjoy <b>30% off storewide</b> on our pure steam-distilled essential oils, temple-grade sandalwood incense, and mineral-rich <b>Pink Himalayan Bath Salts</b>.
            </p>

            <!-- Olive-Green Tip Callout Box (modeled on 2009 Cauldron "Top Tip" box) -->
            <table width="100%" cellpadding="8" cellspacing="0" border="0" style="background:#536e34;border-radius:4px;margin-bottom:10px;">
              <tr>
                <td style="color:#f2f7e8;">
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:12px;font-weight:bold;color:#ffffff;margin-bottom:3px;">
                    November&#39;s Aromatherapy Top Tip: Simmering Steam Bowl
                  </div>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:10px;font-style:italic;line-height:14.5px;color:#e5f0d5;">
                    Fill a ceramic bowl with steaming water and add 4 drops Eucalyptus Globulus, 3 drops French Lavender &amp; 1 drop Cedarwood. Set near your desk or bedside for 15 minutes to clear dry indoor air without electricity.
                  </div>
                </td>
              </tr>
            </table>

            <!-- Compact 2009 Hand-Poured Weekly Specials Table -->
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;color:#3b5224;text-transform:uppercase;letter-spacing:0.3px;border-bottom:2px solid #9ab368;padding-bottom:3px;margin-bottom:6px;">
              Customer Favorites This Week
            </div>
            <table width="100%" cellpadding="4" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Verdana,Arial,sans-serif;font-size:10px;line-height:14px;margin-bottom:10px;">
              <tr style="background:#f5f8ee;border-bottom:1px solid #e1e8d3;">
                <td valign="top"><span style="color:#536e34;font-weight:bold;">&raquo;</span> <b>Deep Rest Roll-On</b> (10ml)<br><span style="font-size:9px;color:#666666;">French Lavender &amp; Roman Chamomile</span></td>
                <td align="right" valign="top" nowrap style="white-space:nowrap;"><span style="color:#888888;text-decoration:line-through;font-size:9px;">$14.00</span> <b style="color:#962a0b;font-size:11px;">$9.80</b><br><a href="#" style="color:#36631c;font-size:9.5px;text-decoration:underline;">Order &raquo;</a></td>
              </tr>
              <tr style="background:#ffffff;border-bottom:1px solid #e1e8d3;">
                <td valign="top"><span style="color:#536e34;font-weight:bold;">&raquo;</span> <b>Clear Air Diffuser Blend</b> (15ml)<br><span style="font-size:9px;color:#666666;">Eucalyptus, Rosemary &amp; Atlas Cedar</span></td>
                <td align="right" valign="top" nowrap style="white-space:nowrap;"><span style="color:#888888;text-decoration:line-through;font-size:9px;">$16.00</span> <b style="color:#962a0b;font-size:11px;">$11.20</b><br><a href="#" style="color:#36631c;font-size:9.5px;text-decoration:underline;">Order &raquo;</a></td>
              </tr>
              <tr style="background:#f5f8ee;border-bottom:1px solid #e1e8d3;">
                <td valign="top"><span style="color:#536e34;font-weight:bold;">&raquo;</span> <b>2 lb Himalayan Salt &amp; Bergamot Soak</b><br><span style="font-size:9px;color:#666666;">Includes hand-turned beechwood scoop</span></td>
                <td align="right" valign="top" nowrap style="white-space:nowrap;"><span style="color:#888888;text-decoration:line-through;font-size:9px;">$19.95</span> <b style="color:#962a0b;font-size:11px;">$13.95</b><br><a href="#" style="color:#36631c;font-size:9.5px;text-decoration:underline;">Order &raquo;</a></td>
              </tr>
            </table>

            <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:12px;line-height:17px;color:#4a632c;margin-bottom:4px;">
              Wishing you calm &amp; restful evenings,<br>
              <b>&mdash; Marissa &amp; The Serenity Botanicals Team</b>
            </div>
            <div style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#666666;">
              <img src="__IMG_promo_ico_usps__" width="14" height="14" alt="USPS" style="vertical-align:-3px;border:0;margin-right:3px;">All CA &amp; West Coast orders ship <b>USPS Priority Mail</b> within 24 hrs from our Santa Cruz workshop.
            </div>
          </td>

          <!-- RIGHT SIDEBAR COLUMN (classic Constant Contact 2009 sidebar) -->
          <td width="190" valign="top" style="background:#f2f6e8;border-left:1px solid #d2dcc0;padding:10px 9px;">
            <!-- Clip-Out Printable Coupon Box -->
            <table width="100%" cellpadding="7" cellspacing="0" border="0" style="background:#ffffe0;border:2px dashed #5d7839;margin-bottom:11px;text-align:center;">
              <tr>
                <td>
                  <div style="font-family:Arial,sans-serif;font-size:9px;font-weight:bold;color:#556e32;letter-spacing:0.4px;"><img src="__IMG_promo_silk_cut__" width="14" height="14" alt="" style="vertical-align:-3px;border:0;margin-right:3px;">CLIP OR USE ONLINE</div>
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:bold;line-height:26px;color:#9c2c0e;margin:3px 0 1px;">30% OFF</div>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:13px;color:#333333;margin-bottom:5px;">
                    Storewide + <b>FREE</b> glass dropper &amp; sandalwood sample on orders $35+
                  </div>
                  <div style="background:#ffffff;border:1px solid #999999;padding:3px 5px;font-family:'Courier New',monospace;font-size:11px;font-weight:bold;color:#222222;margin-bottom:4px;">
                    CODE: BREATHE30
                  </div>
                  <div style="font-family:Verdana,Arial,sans-serif;font-size:8.5px;font-style:italic;color:#666666;margin-bottom:6px;">
                    Expires Sun, Nov 8, 2009
                  </div>
                  <a href="#" style="display:inline-block;background:linear-gradient(180deg,#7ca649 0%,#496b21 100%);color:#ffffff;font-family:Arial,sans-serif;font-size:10px;font-weight:bold;padding:4px 11px;text-decoration:none;border:1px solid #355215;border-radius:2px;">REDEEM OFFER &raquo;</a>
                </td>
              </tr>
            </table>

            <!-- IN THIS ISSUE box -->
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10.5px;font-weight:bold;color:#3b5224;border-bottom:1px solid #c6d1b0;padding-bottom:3px;margin-bottom:5px;">
              IN THIS ISSUE
            </div>
            <div style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:16px;margin-bottom:11px;">
              <a href="#" style="color:#2d5218;text-decoration:underline;">&raquo; 30% Off Autumn Calm Sale</a><br>
              <a href="#" style="color:#2d5218;text-decoration:underline;">&raquo; Simmering Steam Bowl Tip</a><br>
              <a href="#" style="color:#2d5218;text-decoration:underline;">&raquo; Weekly Hand-Poured Picks</a><br>
              <a href="#" style="color:#2d5218;text-decoration:underline;">&raquo; West Coast USPS Notice</a>
            </div>

            <!-- Reader Testimonial Box -->
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10.5px;font-weight:bold;color:#3b5224;border-bottom:1px solid #c6d1b0;padding-bottom:3px;margin-bottom:5px;">
              CUSTOMER NOTE
            </div>
            <div style="background:#ffffff;border:1px solid #d4dec2;padding:6px 7px;font-family:Georgia,serif;font-style:italic;font-size:10px;line-height:14px;color:#444444;margin-bottom:11px;">
              &ldquo;Ordered Monday afternoon and it reached Sacramento by Wednesday! The eucalyptus blend makes our whole apartment feel calmer.&rdquo;
              <div style="font-family:Verdana,Arial,sans-serif;font-style:normal;font-size:9px;color:#6b7859;margin-top:4px;">&mdash; Sandra M., Roseville, CA</div>
            </div>

            <!-- Genuine 2009 Social & Constant Contact Forward Icons -->
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10.5px;font-weight:bold;color:#3b5224;border-bottom:1px solid #c6d1b0;padding-bottom:3px;margin-bottom:6px;">
              JOIN OUR COMMUNITY
            </div>
            <div style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:20px;margin-bottom:8px;">
              <a href="#" style="color:#3b5998;text-decoration:underline;"><img src="__IMG_promo_ico_facebook__" width="14" height="14" alt="Facebook" style="vertical-align:-3px;border:0;margin-right:4px;">Become a Fan on Facebook</a><br>
              <a href="#" style="color:#1b83b5;text-decoration:underline;"><img src="__IMG_promo_ico_twitter__" width="14" height="14" alt="Twitter" style="vertical-align:-3px;border:0;margin-right:4px;">Follow @SerenitySC</a><br>
              <a href="#" style="color:#c45c00;text-decoration:underline;"><img src="__IMG_promo_rss__" width="14" height="14" alt="RSS" style="vertical-align:-3px;border:0;margin-right:4px;">Herbal Journal Blog</a>
            </div>
            <div style="margin-bottom:10px;">
              <a href="#" style="text-decoration:none;"><img src="__IMG_promo_cc_ftf__" width="146" height="20" alt="Forward to a Friend" style="display:block;border:0;"></a>
            </div>

            <!-- Boutique Hours -->
            <div style="border-top:1px dotted #bcc9a1;padding-top:6px;font-family:Verdana,Arial,sans-serif;font-size:9px;line-height:13.5px;color:#556146;">
              <b>Santa Cruz Boutique:</b><br>
              1108 Pacific Ave, Santa Cruz, CA<br>
              Tue&ndash;Sun 10am&ndash;6pm<br>
              (831) 555-0148
            </div>
          </td>
        </tr>

        <!-- Dark Olive Links Footer (modeled directly on 2009 Cauldron footer) -->
        <tr>
          <td colspan="2" style="background:#364a22;padding:9px 14px;color:#dce8ca;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Verdana,Arial,sans-serif;font-size:9.5px;line-height:16px;">
              <tr>
                <td width="33%" valign="top">
                  <b style="color:#ffffff;">Serenity Links</b><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Homepage</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Essential Oils</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Himalayan Bath Salts</a>
                </td>
                <td width="32%" valign="top">
                  &nbsp;<br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Aromatherapy Recipes</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Shipping FAQ</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">&raquo; Contact Us</a>
                </td>
                <td width="35%" valign="top">
                  <b style="color:#ffffff;">Subscription</b><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">Forward this email to a friend</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">Update your email preferences</a><br>
                  <a href="#" style="color:#cde0b0;text-decoration:underline;">Unsubscribe instantly</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Genuine 2009 Constant Contact SafeUnsubscribe & Try It Free Official GIFs -->
      <table width="576" cellpadding="7" cellspacing="0" border="0" style="margin:7px auto 0;background:#ffffff;border:1px solid #a8b58b;font-family:Arial,Helvetica,sans-serif;font-size:9px;line-height:13.5px;color:#555555;">
        <tr>
          <td valign="middle">
            <div style="margin-bottom:4px;"><a href="#" style="text-decoration:none;"><img src="__IMG_promo_cc_safeunsub__" width="118" height="9" alt="SafeUnsubscribe" style="display:block;border:0;"></a></div>
            This email was sent to <b>bmiller79@gmail.com</b> by <a href="#" style="color:#2a5db0;">newsletter@serenitybotanicals.com</a>.<br>
            <a href="#" style="color:#2a5db0;">Update Profile/Email Address</a> | Instant removal with <a href="#" style="color:#2a5db0;">SafeUnsubscribe</a>&trade; | <a href="#" style="color:#2a5db0;">Privacy Policy</a>.<br>
            Serenity Botanicals | 1108 Pacific Ave | Santa Cruz | CA | 95060
          </td>
          <td align="center" valign="middle" width="124" style="border-left:1px solid #e0e0e0;padding-left:8px;">
            <a href="#" style="text-decoration:none;"><img src="__IMG_promo_cc_logo__" width="110" height="50" alt="Email Marketing by Constant Contact - Try It Free" style="display:block;margin:0 auto;border:0;"></a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 12 — Bank of America HQ Relocation to San Francisco (ties into docs/MARKETS_2009.md!)
    {
        "id": "t12",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "finance",
        "subject": "Notice of Corporate Headquarters Relocation to San Francisco, CA",
        "date_list": "Nov 4",
        "snippet": "Bank of America has completed the relocation of its corporate headquarters to 555 California Street, San Francisco. Your routing number remains active...",
        "messages": [
            {
                "sender_name": "Bank of America",
                "sender_email": "onlinebanking@ealerts.bankofamerica.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 5:30 PM",
                "age_str": "23 hours ago",
                "mailed_by": "ealerts.bankofamerica.com",
                "signed_by": "ealerts.bankofamerica.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Verdana,Arial,Helvetica,sans-serif;font-size:11px;color:#333333;background:#ffffff;border:1px solid #cccccc;">
  <tr>
    <td style="padding:14px 16px 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img src="__IMG_brand_bofa__" width="200" height="26" alt="Bank of America" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:12px;color:#666666;font-weight:bold;">Online Banking</td>
      </tr></table>
    </td>
  </tr>
  <tr><td style="height:2px;background:#d4001a;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td style="height:1px;background:#0052c2;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr>
    <td style="padding:16px 18px 8px;line-height:16px;">
      <div style="font-size:14px;font-weight:bold;color:#0052c2;margin-bottom:10px;">Notice of Corporate Headquarters Relocation</div>
      <p style="margin:0 0 10px;">Dear Valued Customer,</p>
      <p style="margin:0 0 10px;">Bank of America has completed the formal relocation of its corporate and western clearing headquarters to <b>555 California Street, San Francisco, CA 94104</b>, operating under the supervision of the Federal Reserve Bank of San Francisco.</p>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 12px;"><tr>
        <td style="background:#eef3fb;border:1px solid #c6d4ea;padding:9px 12px;line-height:16px;">
          <b style="color:#0052c2;">What this means for your account</b>
          <ul style="margin:6px 0 0;padding-left:18px;">
            <li>Your California account number, ABA routing number (121000358), checks, and Visa Check Card continue working without interruption.</li>
            <li>Direct deposits, California payroll, and Pacific Exchange brokerage transfers process normally.</li>
            <li>Outgoing domestic wire transfers and ACH debits to institutions located inside suspended eastern clearing zones remain temporarily unavailable.</li>
          </ul>
        </td>
      </tr></table>
      <p style="margin:0 0 10px;">Thank you for banking with Bank of America.</p>
      <p style="margin:0 0 12px;font-size:10px;color:#666666;">Customer Service: 1-800-432-1000 (Western Operations Center, Concord/Rancho Cordova).<br>Bank of America will never ask you to provide your Online ID, Passcode or SiteKey answers in an email.</p>
    </td>
  </tr>
  <tr>
    <td style="background:#f3f3f3;border-top:1px solid #dddddd;padding:9px 18px;font-size:9px;color:#777777;line-height:13px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">This message was sent to: bmiller79@gmail.com. Please don't reply to this automatically generated email.<br>Bank of America, N.A. Member FDIC. Equal Housing Lender. &copy; 2009 Bank of America Corporation. All rights reserved.<br><a href="#" style="color:#777777;">Privacy &amp; Security</a></td>
        <td align="right" valign="middle" width="90"><img src="__IMG_brand_fdic__" width="44" height="18" alt="Member FDIC" style="vertical-align:middle;border:0;"> &nbsp;<img src="__IMG_brand_ehl__" width="26" height="28" alt="Equal Housing Lender" style="vertical-align:middle;border:0;"></td>
      </tr></table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 13 — Online hobbyist/forum mailing list (Yahoo! Groups Shortwave Radio)
    {
        "id": "t13",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "emergency",
        "subject": "[WestCoastSWL] Re: 7415 kHz / 40m traffic after 1400 PT",
        "date_list": "Nov 4",
        "snippet": "Picking up Memphis ARTCC backup freqs dead silent since 2145Z, lots of MARS traffic on 7305 USB. Anyone in Reno hearing WWV out of Fort Collins?...",
        "messages": [
            {
                "sender_name": "WestCoastSWL",
                "sender_email": "westcoastswl@yahoogroups.com",
                "to_str": "westcoastswl@yahoogroups.com",
                "date_full": "Wed, Nov 4, 2009 at 4:52 PM",
                "age_str": "23 hours ago",
                "mailed_by": "returns.groups.yahoo.com",
                "body": """From: "Don K. (KA6DRT)" <ka6drt_folsom@sbcglobal.net>
Date: Wed Nov 4, 2009 4:50 pm

> Anybody copy 7415 or 7305 USB right after the Memphis news broke?
> My Icom R75 went crazy with EAMs on 11175 kHz around 1410 PT.

Yeah copied at least four long EAMs on 11175 USB between 1405 and 1440 PT here in Folsom on a 40-ft random wire. Also noticed Memphis ARTCC HF backup went totally dead after 2145Z.

Unrelated question — is anybody else getting terrible copy on WWV 10000 kHz out of Fort Collins this week? Barely S3 here, WWVH Hawaii is actually stomping all over it in the afternoon now. Heard on 75 meters last night that Fort Collins has been running reduced transmitter power on diesel since September.

Reminder to the new folks who joined this month: please do NOT post exact unit callsigns or base flight numbers to the list. Keep it to freqs, SINPO reports, and propagation so Yahoo doesn't yank the group under the FCC directive.

73,
Don / KA6DRT (Folsom, CA)

------------------------------------

Yahoo! Groups Links
<*> To visit your group on the web, go to:
    http://groups.yahoo.com/group/WestCoastSWL/
<*> To unsubscribe from this group, send an email to:
    WestCoastSWL-unsubscribe@yahoogroups.com""",
            }
        ],
    },

    # 14 — Steam Weekend Deal / Left 4 Dead 2 Pre-order (Nov 17, 2009!)
    {
        "id": "t14",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "gaming",
        "subject": "Pre-Purchase Left 4 Dead 2 and Save 10% — Plus L4D1 50% Off!",
        "date_list": "Nov 4",
        "snippet": "Steam — Left 4 Dead 2 unlocks November 17! Pre-purchase now for $44.99 and get early access to the demo plus the exclusive Baseball Bat...",
        "messages": [
            {
                "sender_name": "Steam",
                "sender_email": "noreply@steampowered.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 1:15 PM",
                "age_str": "1 day ago",
                "mailed_by": "steampowered.com",
                "has_blocked_images": True,
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,Verdana,sans-serif;font-size:12px;color:#c6c6c6;background:#1b1b1b;">
  <tr>
    <td style="background:#171a21;padding:8px 14px;border-bottom:1px solid #3c3c3c;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img data-blocked-src="__IMG_brand_steam__" width="148" height="45" alt="Steam" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:10px;color:#8d8d8d;">Visit the <a href="#" style="color:#a4d007;">Steam Store</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:14px 14px 4px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#282828;border:1px solid #3d3d3d;"><tr>
        <td width="290" valign="top"><img data-blocked-src="__IMG_brand_l4d2__" width="290" height="136" alt="Left 4 Dead 2" style="display:block;border:0;"></td>
        <td valign="top" style="padding:12px 12px 10px;">
          <div style="color:#ffffff;font-size:15px;font-weight:bold;margin-bottom:4px;">Left 4 Dead 2</div>
          <div style="font-size:11px;color:#8d8d8d;margin-bottom:10px;">Pre-Purchase Now &bull; Unlocks November 17, 2009</div>
          <table cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:#4c6b22;color:#a4d007;font-size:17px;font-weight:bold;padding:5px 7px;">-10%</td>
            <td style="background:#000000;padding:3px 8px;font-size:11px;line-height:13px;"><span style="color:#626366;text-decoration:line-through;">$49.99</span><br><span style="color:#a4d007;font-weight:bold;">$44.99 USD</span></td>
          </tr></table>
          <div style="font-size:10px;color:#8d8d8d;margin-top:8px;">Four-Pack: $134.99</div>
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 14px 6px;line-height:17px;">
      Set in the American South from Savannah to New Orleans, Valve's highly anticipated co-op sequel introduces new Survivors, melee weapons, and the AI Director 2.0. Pre-purchase on Steam today to get instant access to the <b style="color:#ffffff;">Left 4 Dead 2 Demo</b> plus the exclusive Baseball Bat melee weapon.
    </td>
  </tr>
  <tr>
    <td style="padding:6px 14px 4px;">
      <div style="color:#a4d007;font-size:13px;font-weight:bold;border-bottom:1px solid #3d3d3d;padding-bottom:4px;margin-bottom:8px;">MIDWEEK MADNESS</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#282828;border:1px solid #3d3d3d;"><tr>
        <td width="180" valign="top"><img data-blocked-src="__IMG_brand_l4d1__" width="180" height="84" alt="Left 4 Dead" style="display:block;border:0;"></td>
        <td valign="middle" style="padding:8px 12px;">
          <div style="color:#ffffff;font-weight:bold;margin-bottom:3px;">Left 4 Dead</div>
          <div style="font-size:11px;color:#8d8d8d;margin-bottom:6px;">Offer ends Thursday at 4:00 PM PST</div>
          <table cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:#4c6b22;color:#a4d007;font-size:13px;font-weight:bold;padding:3px 6px;">-50%</td>
            <td style="background:#000000;padding:2px 7px;font-size:11px;line-height:13px;"><span style="color:#626366;text-decoration:line-through;">$29.99</span> <span style="color:#a4d007;font-weight:bold;">$14.99</span></td>
          </tr></table>
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 14px;font-size:10px;color:#8d8d8d;line-height:14px;">
      <i>Download Tip:</i> For fastest speeds in North America, open Steam &gt; Settings &gt; Downloads and select <b>US - Seattle</b>, <b>US - San Jose</b>, or <b>US - Los Angeles</b>.
    </td>
  </tr>
  <tr>
    <td style="background:#101010;border-top:1px solid #3c3c3c;padding:10px 14px;font-size:9px;color:#6d6d6d;line-height:13px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="74" valign="middle"><img data-blocked-src="__IMG_brand_valve__" width="64" height="18" alt="Valve" style="display:block;border:0;"></td>
        <td valign="middle">&copy; 2009 Valve Corporation. All rights reserved. All trademarks are property of their respective owners in the US and other countries.<br>Valve Corporation, PO Box 1688, Bellevue, WA 98009. <a href="#" style="color:#8d8d8d;">Unsubscribe</a> | <a href="#" style="color:#8d8d8d;">Privacy Policy</a></td>
      </tr></table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 15 — Sister Jen in Portland (Cascadia!) — 2-message thread
    {
        "id": "t15",
        "folder": "inbox",
        "unread": False,
        "starred": True,
        "labels": ["Family"],
        "ad_cat": "default",
        "subject": "Re: Red Bluff crossing / coming down for Thanksgiving?",
        "date_list": "Nov 4",
        "snippet": "Ugh I went to the DMV on Powell yesterday to ask about the transit stamp and waited 2 hours just to get told they need a separate Jefferson...",
        "messages": [
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Jen Miller <jen.miller.pdx@gmail.com>",
                "date_full": "Tue, Nov 3, 2009 at 8:40 PM",
                "age_str": "2 days ago",
                "mailed_by": "gmail.com",
                "body": """Hey Jen,

Mom's already stressing about Thanksgiving. Are you gonna try driving down I-5 or taking Amtrak? Heard Cascades still runs to Eugene but not sure what's going on past Medford anymore. If you do drive down, stop by my place in Sac first and we can caravan down 99 to Fresno.

Also did you ever find my Canon battery charger from when you visited in January?

-Brian""",
            },
            {
                "sender_name": "Jen Miller",
                "sender_email": "jen.miller.pdx@gmail.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Wed, Nov 4, 2009 at 11:20 AM",
                "age_str": "1 day ago",
                "mailed_by": "gmail.com",
                "body": """Ugh I went to the DMV on Powell yesterday to ask about the Cascadia exit/re-entry transit stamp and waited 2 hours just to get told they can't guarantee how long the State of Jefferson inspection post at Yreka/Red Bluff takes on holiday weekends. Girl at my coffee shop drove to Redding last week and sat in line almost 4 hours while they checked trunks for fuel cans.

Amtrak Coast Starlight hasn't run south of Klamath Falls since July so driving is the only real option unless I want to pay $480 for a Horizon Air flight to SMF (no thanks!). I'm gonna see if I can get Tuesday off so I can leave early.

Things up here are honestly pretty normal except produce is weirdly expensive — $2.50 for ONE avocado at Fred Meyer because the Central Valley trucks get stuck at the border. On the plus side my roommate's dumb cat finally stopped peeing on my backpack.

And YES I have your Canon charger in my desk drawer! I'll mail it if I can't make it down.

-Jen""",
            },
        ],
    },

    # 48 — Classmates.com 2009 "3 high school classmates searched for you!" classic annoying email
    {
        "id": "t48",
        "folder": "inbox",
        "unread": True,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "default",
        "subject": "Brian, 3 classmates from Bella Vista High School just searched for you!",
        "date_list": "Nov 3",
        "snippet": "Classmates.com — Who's looking for you at Bella Vista High School (Fair Oaks, CA)? 3 alumni from Class of 1997 searched for your name or viewed...",
        "messages": [
            {
                "sender_name": "Classmates.com",
                "sender_email": "member_services@email.classmates.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Tue, Nov 3, 2009 at 6:42 PM",
                "age_str": "2 days ago",
                "mailed_by": "email.classmates.com",
                "signed_by": "email.classmates.com",
                "has_blocked_images": True,
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #c5d6a0;">
  <!-- Top Pre-header -->
  <tr>
    <td style="background:#f4f8eb;padding:5px 12px;border-bottom:1px solid #dbe6c3;font-family:Verdana,Arial,sans-serif;font-size:10px;color:#666666;">
      To ensure you receive Classmates.com emails, add <b>member_services@email.classmates.com</b> to your address book.
      <span style="float:right;"><a href="#" style="color:#003399;text-decoration:underline;">View online</a></span>
    </td>
  </tr>
  <!-- Genuine 2009 Classmates.com Logo Header -->
  <tr>
    <td style="padding:10px 14px 8px;background:#ffffff;border-bottom:3px solid #69a628;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" width="270">
            <img data-blocked-src="__IMG_promo_cm_logo__" width="210" height="63" alt="Classmates.com" style="display:block;border:0;">
          </td>
          <td valign="middle" align="right" style="font-family:Verdana,Arial,sans-serif;font-size:10.5px;color:#555555;line-height:15px;">
            <b style="color:#003399;font-size:11px;">MEMBER ACTIVITY ALERT</b><br>
            Bella Vista High School &bull; Fair Oaks, CA<br>
            <span style="color:#69a628;font-weight:bold;">Class of 1997</span> &nbsp;|&nbsp; <a href="#" style="color:#003399;text-decoration:underline;">Sign In</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Green School Alert Banner -->
  <tr>
    <td style="background:#edf5dc;padding:12px 16px;border-bottom:1px solid #cde0a8;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td width="56" valign="top">
            <img data-blocked-src="__IMG_promo_cm_school__" width="47" height="39" alt="School" style="display:block;border:0;">
          </td>
          <td valign="middle">
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#1b4d0e;line-height:21px;">
              Brian, 3 classmates from Bella Vista High School just searched for you!
            </div>
            <div style="font-family:Verdana,Arial,sans-serif;font-size:11px;color:#444444;margin-top:3px;">
              You have <b>3 new profile &amp; search notifications</b> waiting in your Classmates inbox.
            </div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Classic 2009 Locked/Redacted Classmates Activity Table -->
  <tr>
    <td style="padding:14px 16px 10px;">
      <div style="font-size:12px;line-height:17px;margin-bottom:10px;">
        Hi Brian,<br><br>
        Old friends from <b>Bella Vista High School</b> have been looking for you on Classmates.com this week. Upgrade to <b>Gold Membership</b> to see their full names, read your Guestbook notes, and reconnect!
      </div>
      <table width="100%" cellpadding="7" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid #c9d6e8;font-size:11.5px;margin-bottom:12px;">
        <tr style="background:#e8eff9;border-bottom:1px solid #c9d6e8;color:#003366;font-weight:bold;font-size:11px;">
          <td width="34%">Classmate</td>
          <td width="20%">Class Year</td>
          <td width="46%">Recent Activity</td>
        </tr>
        <tr style="background:#ffffff;border-bottom:1px solid #e4e9f0;">
          <td><b style="color:#003399;">J***** M*****</b><br><span style="font-size:10px;color:#777777;">Name hidden</span></td>
          <td>Class of 1997</td>
          <td><b>Searched for your name</b> (Nov 3)<br><a href="#" style="color:#003399;font-size:10.5px;text-decoration:underline;">See who searched for you &raquo;</a></td>
        </tr>
        <tr style="background:#f9fbfd;border-bottom:1px solid #e4e9f0;">
          <td><b style="color:#003399;">K****y R*****</b><br><span style="font-size:10px;color:#777777;">Name hidden</span></td>
          <td>Class of 1997</td>
          <td><b>Viewed your profile &amp; bio</b> (Nov 2)<br><a href="#" style="color:#003399;font-size:10.5px;text-decoration:underline;">View their profile now &raquo;</a></td>
        </tr>
        <tr style="background:#ffffff;">
          <td><b style="color:#003399;">D***d T*****</b><br><span style="font-size:10px;color:#777777;">Name hidden</span></td>
          <td>Class of 1996</td>
          <td><b>Signed your Guestbook!</b> (Nov 1)<br><a href="#" style="color:#003399;font-size:10.5px;text-decoration:underline;">Read Guestbook note &raquo;</a></td>
        </tr>
      </table>

      <!-- Glossy 2009 Gold Upgrade CTA -->
      <table width="100%" cellpadding="10" cellspacing="0" border="0" style="background:#fffbe6;border:1px solid #e6c65a;margin-bottom:12px;">
        <tr>
          <td valign="middle">
            <div style="font-size:12.5px;font-weight:bold;color:#003399;">Don't leave old friends waiting &mdash; Become a Gold Member!</div>
            <div style="font-size:11px;color:#444444;margin-top:3px;">
              &bull; See who searched for you &amp; viewed your profile<br>
              &bull; Read and reply to all Classmates emails &amp; Guestbook messages<br>
              &bull; Browse <b>184 Bella Vista High School alumni</b> who updated their city in 2009
            </div>
          </td>
          <td width="165" align="center" valign="middle">
            <a href="#" style="display:inline-block;background:linear-gradient(180deg,#ffbe3b 0%,#e08500 100%);color:#ffffff;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;padding:8px 14px;text-decoration:none;border:1px solid #b86b00;border-radius:3px;text-shadow:0 1px 0 rgba(0,0,0,0.3);">See Who It Is &raquo;</a>
            <div style="font-size:9.5px;color:#666666;margin-top:4px;">Plans from $2.99/mo*</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Genuine 2009 United Online Footer -->
  <tr>
    <td style="background:#f5f5f5;border-top:1px solid #dddddd;padding:10px 14px;font-family:Verdana,Arial,sans-serif;font-size:9.5px;color:#777777;line-height:14px;">
      <div style="margin-bottom:6px;">
        <img data-blocked-src="__IMG_promo_cm_united__" width="230" height="25" alt="Classmates Online is a United Online Company" style="display:block;border:0;">
      </div>
      *Monthly price based on 2-year Gold Membership billed in full at $71.76. Membership automatically renews unless canceled.<br>
      You are receiving this email because you registered at Classmates.com with <b>bmiller79@gmail.com</b>.<br>
      <a href="#" style="color:#003399;">Unsubscribe</a> &nbsp;|&nbsp; <a href="#" style="color:#003399;">Email Preferences</a> &nbsp;|&nbsp; <a href="#" style="color:#003399;">Privacy Policy</a><br>
      Classmates Online, Inc., 16300 Christensen Road, Suite 400, Tukwila, WA 98188. &copy; 1995&ndash;2009 Classmates Online, Inc.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 16 — Netflix 2009 Red Envelope DVD email
    {
        "id": "t16",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "default",
        "subject": "We have received No Country for Old Men",
        "date_list": "Nov 3",
        "snippet": "Netflix — We received your DVD of No Country for Old Men on Tuesday, Nov 3, 2009. Shipping next from Sacramento hub: The Dark Knight...",
        "messages": [
            {
                "sender_name": "Netflix",
                "sender_email": "info@netflix.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Tue, Nov 3, 2009 at 4:09 PM",
                "age_str": "2 days ago",
                "mailed_by": "netflix.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #cccccc;">
  <tr>
    <td style="padding:10px 14px 8px;border-bottom:1px solid #e3e3e3;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img src="__IMG_brand_netflix__" width="100" height="47" alt="NETFLIX" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:11px;color:#999999;"><a href="#" style="color:#333333;">Your Account</a> &nbsp;|&nbsp; <a href="#" style="color:#333333;">Your Queue</a> &nbsp;|&nbsp; <a href="#" style="color:#333333;">Help</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:16px 18px 6px;line-height:17px;">
      <p style="margin:0 0 6px;">Dear Brian,</p>
      <div style="font-size:16px;font-weight:bold;color:#b9090b;margin:0 0 12px;">We have received:</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f7f6f2;border:1px solid #e1ddd0;margin-bottom:14px;"><tr>
        <td style="padding:10px 12px;">
          <a href="#" style="color:#2f6aa8;font-weight:bold;font-size:13px;text-decoration:none;">No Country for Old Men</a> <span style="color:#666666;">(2007)</span><br>
          <span style="color:#666666;font-size:11px;">Received on Tuesday, 11/03/09 at our Sacramento, CA shipping center.</span>
          <div style="margin-top:7px;font-size:11px;color:#666666;">How would you rate it? <span style="color:#c9c9c9;font-size:14px;letter-spacing:1px;">&#9733;&#9733;&#9733;&#9733;&#9733;</span> <a href="#" style="color:#2f6aa8;">Rate this movie</a></div>
        </td>
      </tr></table>
      <div style="font-size:13px;font-weight:bold;color:#333333;border-bottom:1px solid #e3e3e3;padding-bottom:4px;margin-bottom:8px;">We are shipping:</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:14px;"><tr>
        <td style="padding:2px 0;">
          <a href="#" style="color:#2f6aa8;font-weight:bold;text-decoration:none;">The Dark Knight</a> <span style="color:#666666;">(2008)</span><br>
          <span style="font-size:11px;color:#666666;">Expected arrival: <b style="color:#333333;">Thursday, 11/05/09</b></span>
        </td>
      </tr></table>
      <p style="margin:0 0 12px;font-size:11px;color:#666666;">Did you know? You can watch thousands of movies &amp; TV episodes instantly on your PC or Mac with <a href="#" style="color:#2f6aa8;">Watch Instantly</a>, included at no extra cost with your $8.99/mo plan.</p>
    </td>
  </tr>
  <tr>
    <td style="background:#f2f2f2;border-top:1px solid #e3e3e3;padding:8px 18px;font-size:10px;color:#888888;line-height:13px;">
      Questions? Visit the <a href="#" style="color:#888888;">Help Center</a>. This email was sent to bmiller79@gmail.com.<br>
      &copy; 1997-2009 Netflix, Inc. 100 Winchester Circle, Los Gatos, CA 95032. <a href="#" style="color:#888888;">Privacy Policy</a>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 17 — School Library Overdue Notice (CSUS)
    {
        "id": "t17",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["CSUS"],
        "ad_cat": "school",
        "subject": "Courtesy Overdue Notice - Sacramento State Library",
        "date_list": "Nov 3",
        "snippet": "The following item is 4 days overdue: Cadillac Desert: The American West and Its Disappearing Water (Reisner, Marc). Current fine: $1.00...",
        "messages": [
            {
                "sender_name": "CSUS University Library",
                "sender_email": "circ@lib.csus.edu",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Tue, Nov 3, 2009 at 8:00 AM",
                "age_str": "2 days ago",
                "mailed_by": "lib.csus.edu",
                "body": """CALIFORNIA STATE UNIVERSITY, SACRAMENTO
UNIVERSITY LIBRARY — CIRCULATION SERVICES

Patron: MILLER, BRIAN
Barcode: 2048900184721

The following library material is now OVERDUE:

  Title:      Cadillac Desert: The American West and Its Disappearing Water
  Author:     Reisner, Marc
  Call No.:   HD1695.W4 R45 1993
  Due Date:   10-30-09
  Accrued:    $1.00 ($0.25/day)

Please return the item to the 2nd floor Circulation Desk or renew online via Eureka (http://eureka.lib.csus.edu) before registration holds are applied. Note: Interlibrary Loan (ILL) requests to universities outside California, Oregon, Washington, and Arizona remain suspended until further notice.""",
            }
        ],
    },

    # 49 — iTunes Store 2009 Electronic Receipt ($0.99 hit single: Owl City - Fireflies)
    {
        "id": "t49",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "default",
        "subject": "Your receipt No. 119482736105",
        "date_list": "Nov 2",
        "snippet": "iTunes Store — Billed To: Brian Miller (Visa ....7194) | Order Number: M4H8N2K9P1 | Fireflies - Owl City (Ocean Eyes) | Song | $0.99 | Order Total: $0.99",
        "messages": [
            {
                "sender_name": "iTunes Store",
                "sender_email": "do_not_reply@itunes.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Nov 2, 2009 at 9:14 PM",
                "age_str": "3 days ago",
                "mailed_by": "itunes.com",
                "signed_by": "itunes.com",
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:'Lucida Grande','Lucida Sans Unicode',Arial,Verdana,sans-serif;font-size:11px;color:#333333;background:#ffffff;border:1px solid #d4d4d4;">
  <!-- Classic 2009 Apple iTunes Store Header -->
  <tr>
    <td style="padding:14px 18px 11px;background:linear-gradient(180deg,#ffffff 0%,#f2f2f2 100%);border-bottom:1px solid #d4d4d4;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td width="46" valign="middle">
            <img src="__IMG_promo_itunes_disc__" width="38" height="37" alt="iTunes Store" style="display:block;border:0;">
          </td>
          <td valign="middle">
            <div style="font-size:18px;font-weight:bold;color:#333333;letter-spacing:-0.3px;">iTunes Store</div>
          </td>
          <td align="right" valign="middle" style="font-size:15px;color:#777777;font-weight:normal;">
            Receipt
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Account & Order Metadata Thin-Line Grid -->
  <tr>
    <td style="padding:16px 18px 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid #dddddd;background:#fafafa;font-size:11px;line-height:16px;">
        <tr>
          <td width="50%" valign="top" style="padding:9px 11px;border-right:1px solid #dddddd;">
            <div style="font-size:10px;color:#777777;text-transform:uppercase;margin-bottom:2px;">Billed To</div>
            <b>Brian Miller</b><br>
            2418 Northrop Ave, Apt 14<br>
            Sacramento, CA 95825<br>
            USA<br>
            <span style="color:#555555;">Visa ....7194</span>
          </td>
          <td width="50%" valign="top" style="padding:9px 11px;">
            <table width="100%" cellpadding="1" cellspacing="0" border="0" style="font-size:11px;line-height:16px;">
              <tr><td style="color:#777777;" width="94">Apple ID:</td><td><b>bmiller79@gmail.com</b></td></tr>
              <tr><td style="color:#777777;">Order Number:</td><td><b>M4H8N2K9P1</b></td></tr>
              <tr><td style="color:#777777;">Receipt Date:</td><td>11/02/09</td></tr>
              <tr><td style="color:#777777;">Order Total:</td><td><b>$0.99</b></td></tr>
              <tr><td style="color:#777777;">Billed To:</td><td>Visa ....7194</td></tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Iconic 2009 Apple Gray/White Thin-Line Itemized Table -->
  <tr>
    <td style="padding:4px 18px 12px;">
      <table width="100%" cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid #d9d9d9;font-size:11px;">
        <tr style="background:#efefef;border-bottom:1px solid #d9d9d9;color:#555555;font-weight:bold;font-size:10.5px;">
          <td width="92" style="border-right:1px solid #e2e2e2;">Item Number</td>
          <td style="border-right:1px solid #e2e2e2;">Description</td>
          <td width="64" style="border-right:1px solid #e2e2e2;">Type</td>
          <td width="72" align="right">Unit Price</td>
        </tr>
        <tr style="background:#ffffff;border-bottom:1px solid #e5e5e5;">
          <td valign="top" style="color:#555555;border-right:1px solid #eeeeee;">320569549</td>
          <td valign="top" style="border-right:1px solid #eeeeee;">
            <b>Fireflies</b> &mdash; Owl City<br>
            <span style="color:#666666;font-size:10px;">Album: Ocean Eyes &bull; Universal Republic Records</span><br>
            <a href="#" style="color:#0066cc;font-size:10px;text-decoration:underline;">Report a Problem</a>
          </td>
          <td valign="top" style="color:#555555;border-right:1px solid #eeeeee;">Song</td>
          <td valign="top" align="right" style="color:#333333;">$0.99</td>
        </tr>
        <tr style="background:#f9f9f9;">
          <td colspan="3" align="right" style="color:#666666;padding:5px 8px;border-bottom:1px solid #ececec;">Subtotal:</td>
          <td align="right" style="padding:5px 8px;border-bottom:1px solid #ececec;">$0.99</td>
        </tr>
        <tr style="background:#f9f9f9;">
          <td colspan="3" align="right" style="color:#666666;padding:5px 8px;border-bottom:1px solid #dcdcdc;">Tax:</td>
          <td align="right" style="padding:5px 8px;border-bottom:1px solid #dcdcdc;">$0.00</td>
        </tr>
        <tr style="background:#efefef;">
          <td colspan="3" align="right" style="font-weight:bold;color:#222222;padding:6px 8px;">Order Total:</td>
          <td align="right" style="font-weight:bold;color:#222222;padding:6px 8px;">$0.99</td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Apple Legal & Support Footer -->
  <tr>
    <td style="padding:10px 18px 14px;border-top:1px solid #e5e5e5;background:#fafafa;font-size:10px;color:#666666;line-height:15px;">
      <b>Please retain for your records.</b><br>
      You can review your purchase history at any time in the iTunes Store by clicking your Apple ID in the upper-right corner.<br>
      See the iTunes Store <a href="#" style="color:#0066cc;text-decoration:underline;">Terms of Sale</a> &nbsp;|&nbsp; <a href="#" style="color:#0066cc;text-decoration:underline;">Customer Service</a> &nbsp;|&nbsp; <a href="#" style="color:#0066cc;text-decoration:underline;">Privacy Policy</a><br>
      <span style="color:#888888;">Copyright &copy; 2009 Apple Inc. All rights reserved. 1 Infinite Loop, Cupertino, CA 95014.</span>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 18 — Online gaming friend (网友 — WoW / Tichondrius)
    {
        "id": "t18",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "gaming",
        "subject": "u transferring off stormrage or staying??",
        "date_list": "Nov 2",
        "snippet": "yo brian, half the guild rerolled horde on Tichondrius cuz Blizzard said the east coast server cluster isn't coming back anytime soon...",
        "messages": [
            {
                "sender_name": "Mark Henderson",
                "sender_email": "m_henderson88@gmail.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Nov 2, 2009 at 11:47 PM",
                "age_str": "2 days ago",
                "mailed_by": "gmail.com",
                "body": """yo brian,

haven't seen u on xfire or vent all week. half the old raid group finally gave up and rerolled horde on Tichondrius (LA datacenter) cuz blizzard posted on the forums that the boston/nyc server cluster isn't coming back online anytime soon (no shit lol). my old pally is basically stuck in limbo forever.

im already lvl 66 on a death knight, me and jay are running hellfire ramparts most nights after 9pm PST. ping is like 28ms from sacramento. also blizzard Irvine is letting people transfer off dead east realms for free if u open a GM ticket, took like 3 days for mine.

lmk if u roll on tich, whisper Kaelthar or add me on aim (mhendo88).

-mark""",
            }
        ],
    },

    # 19 — Craigslist reply (local Sacramento kerosene heater barter/sale)
    {
        "id": "t19",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "emergency",
        "subject": "Re: Kerosene heater + 2 cans (Citrus Heights)",
        "date_list": "Nov 2",
        "snippet": "Hi Brian, yes I still have the DuraHeat 23,000 BTU heater. Wick is brand new from Ace Hardware last winter. I'm firm on $75 cash OR $50 + 4 tan...",
        "messages": [
            {
                "sender_name": "Tom (craigslist)",
                "sender_email": "sale-9xkp4-1448902112@craigslist.org",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Nov 2, 2009 at 6:18 PM",
                "age_str": "3 days ago",
                "mailed_by": "craigslist.org",
                "body": """Hi Brian,

Yes I still have the DuraHeat 23,000 BTU kerosene heater. Wick is brand new from Ace Hardware last winter and it comes with two empty 5-gallon blue cans (sorry no fuel, used the last of it in August).

I'm firm on $75 cash OR $50 + 4 tan federal gas coupons. No personal checks. I'm off Sunrise and Greenback in Citrus Heights and can meet in the Safeway parking lot before 5pm (don't like driving around after dark anymore).

Call me at 916-555-0148 if you want to look at it tomorrow.

-Tom

> On Mon, Nov 2, 2009 at 4:02 PM, Brian Miller <bmiller79@gmail.com> wrote:
> Hi, is the kerosene heater from your Sacramento craigslist ad still available?
> Would you take $60 cash? I can pick up after work.""",
            }
        ],
    },

    # 50 — FreeCreditReport.com 2009 Experian / Triple Advantage classic annoying promo email
    {
        "id": "t50",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "default",
        "subject": "Brian: Get your FREE Credit Report and Credit Score in seconds!",
        "date_list": "Nov 1",
        "snippet": "FreeCreditReport.com (by Experian) — Know Your Score! Checking your own credit won't lower your score. Check your Report, Guard your Identity...",
        "messages": [
            {
                "sender_name": "FreeCreditReport.com",
                "sender_email": "offers@e.freecreditreport.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Sun, Nov 1, 2009 at 10:27 AM",
                "age_str": "4 days ago",
                "mailed_by": "e.freecreditreport.com",
                "signed_by": "e.freecreditreport.com",
                "has_blocked_images": True,
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #b8c6db;">
  <!-- Top Bar -->
  <tr>
    <td style="background:#eef3fa;padding:5px 12px;border-bottom:1px solid #d0dcf0;font-family:Verdana,Arial,sans-serif;font-size:10px;color:#555555;">
      Having trouble viewing this email? <a href="#" style="color:#1b4fa8;text-decoration:underline;">Click here to view in your browser</a>.
    </td>
  </tr>
  <!-- Genuine Nov 2009 FreeCreditReport.com + Experian Header -->
  <tr>
    <td style="padding:12px 14px 10px;background:#ffffff;border-bottom:3px solid #1b4fa8;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" width="315">
            <img data-blocked-src="__IMG_promo_fcr_logo__" width="280" height="49" alt="FreeCreditReport.com - Know your Score" style="display:block;border:0;">
          </td>
          <td valign="middle" align="right">
            <img data-blocked-src="__IMG_promo_fcr_experian__" width="103" height="28" alt="Experian" style="display:inline-block;border:0;">
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Bold 2009 Royal Blue Hero Strip -->
  <tr>
    <td style="background:linear-gradient(180deg,#2563c2 0%,#153f8a 100%);padding:14px 18px;color:#ffffff;text-align:center;">
      <div style="font-size:21px;font-weight:bold;line-height:25px;text-shadow:0 1px 1px rgba(0,0,0,0.35);">
        Experian&reg; Free Credit Score &amp; Report!
      </div>
      <div style="font-size:13px;color:#ffe680;font-weight:bold;margin-top:4px;">
        Checking your own credit <u>won't</u> lower your score!
      </div>
    </td>
  </tr>
  <!-- 3-Column Feature Strip (verbatim Nov 2009 FreeCreditReport.com copy) -->
  <tr>
    <td style="padding:14px 14px 6px;background:#f7f9fc;border-bottom:1px solid #dce4f0;">
      <table width="100%" cellpadding="6" cellspacing="0" border="0" style="font-size:11px;line-height:15px;">
        <tr>
          <td width="33%" valign="top" style="border-right:1px solid #dde4ef;">
            <div style="font-weight:bold;color:#1b4fa8;font-size:12px;margin-bottom:3px;">&#10003; Check your Report</div>
            See who's been checking your credit. Look for potential inaccuracies and unauthorized activity.
          </td>
          <td width="33%" valign="top" style="border-right:1px solid #dde4ef;">
            <div style="font-weight:bold;color:#1b4fa8;font-size:12px;margin-bottom:3px;">&#10003; Guard your Identity</div>
            We'll closely monitor** your Experian&reg;, Equifax&reg; and TransUnion&reg; Credit Reports every day.
          </td>
          <td width="34%" valign="top">
            <div style="font-weight:bold;color:#1b4fa8;font-size:12px;margin-bottom:3px;">&#10003; Know your Score</div>
            Higher scores usually mean lower interest rates on new loans, which could save you money.
          </td>
        </tr>
      </table>
    </td>
  </tr>
  <!-- Genuine 2009 Glossy Orange Pill CTA Button -->
  <tr>
    <td align="center" style="padding:16px 18px 14px;background:#ffffff;">
      <div style="font-size:12.5px;color:#222222;margin-bottom:10px;">
        <b>Don't guess before you apply for an auto loan, apartment, or credit card!</b><br>
        Get instant online access to your Experian Credit Report and PLUS Score&reg; right now.
      </div>
      <a href="#" style="text-decoration:none;">
        <img data-blocked-src="__IMG_promo_fcr_btn__" width="310" height="65" alt="Get your Free Credit Report &amp; Score!" style="display:inline-block;border:0;">
      </a>
      <div style="font-size:10.5px;color:#555555;margin-top:6px;">
        <img data-blocked-src="__IMG_promo_silk_lock__" width="14" height="14" alt="Secure" style="vertical-align:-3px;border:0;margin-right:4px;">128-bit SSL Encrypted &bull; Instant Online Delivery &bull; #1 Credit Report Site*
      </div>
    </td>
  </tr>
  <!-- Infamous 2009 Triple Advantage Fine-Print Disclosure Box (verbatim Nov 2009 Wayback text) -->
  <tr>
    <td style="padding:10px 14px;background:#f4f4f4;border-top:1px solid #d5d5d5;font-family:Verdana,Arial,sans-serif;font-size:9px;color:#666666;line-height:13px;">
      <b>IMPORTANT INFORMATION:</b> When you order your free report here, you will begin your free trial membership in <b>Triple Advantage<sup>SM</sup> Credit Monitoring</b>. If you don't cancel your membership within the 7-day trial period**, you will be billed <b>$14.95</b> for each month that you continue your membership. ConsumerInfo.com, Inc. and FreeCreditReport.com are not affiliated with the annual free credit report program. Under a new Federal law, you have the right to receive a free copy of your credit report once every 12 months from each of the three nationwide consumer reporting companies. To request your free annual report under that law, you must go to <a href="#" style="color:#1b4fa8;">www.annualcreditreport.com</a>.<br><br>
      *According to comScore MediaMetrix 2.0. **Monitoring with Experian begins within 48 hours of enrollment in your free trial. Monitoring with Equifax and TransUnion takes approximately 4 days to begin. You may cancel your trial membership any time within 7 days of enrollment without charge.<br><br>
      ConsumerInfo.com, Inc., an Experian company &bull; 475 Anton Blvd., Costa Mesa, CA 92626.<br>
      <a href="#" style="color:#1b4fa8;">Unsubscribe</a> &nbsp;|&nbsp; <a href="#" style="color:#1b4fa8;">Privacy Policy</a> &nbsp;|&nbsp; <a href="#" style="color:#1b4fa8;">Terms &amp; Conditions</a>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 20 — Amazon.com 2009 Shipping Confirmation
    {
        "id": "t20",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "emergency",
        "subject": "Your Amazon.com order has shipped (#104-8829143-5521009)",
        "date_list": "Nov 1",
        "snippet": "Amazon.com has shipped the following items from Fernley, NV: Eton FR360 Solarlink Weather Radio, Sanyo Eneloop AA (8-Pack), The Road...",
        "messages": [
            {
                "sender_name": "Amazon.com",
                "sender_email": "ship-confirm@amazon.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Sun, Nov 1, 2009 at 3:22 PM",
                "age_str": "4 days ago",
                "mailed_by": "bounces.amazon.com",
                "signed_by": "amazon.com",
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Verdana,Arial,Helvetica,sans-serif;font-size:11px;color:#000000;background:#ffffff;">
  <tr>
    <td style="padding:6px 4px 6px 0;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="bottom"><img src="__IMG_brand_amazon__" width="136" height="27" alt="Amazon.com" style="display:block;border:0;"></td>
        <td align="right" valign="bottom" style="font-size:10px;"><a href="#" style="color:#003399;">Your Orders</a> &nbsp;|&nbsp; <a href="#" style="color:#003399;">Your Account</a> &nbsp;|&nbsp; <a href="#" style="color:#003399;">Amazon.com</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="border-top:1px solid #e47911;padding:10px 0 4px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="top" style="font-size:18px;color:#cc6600;font-family:Arial,Helvetica,sans-serif;">Shipping Confirmation</td>
        <td align="right" valign="top" style="font-size:11px;">Order <a href="#" style="color:#003399;">#104-8829143-5521009</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 0 10px;line-height:15px;">
      Hello Brian Miller,<br><br>
      We thought you'd like to know that we shipped your items, and that this completes your order. Your order is being shipped and cannot be changed by you or by our customer service department.
    </td>
  </tr>
  <tr>
    <td>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#efefef;border:1px solid #dddddd;"><tr>
        <td width="55%" valign="top" style="padding:10px 12px;line-height:16px;">
          <div style="color:#cc6600;font-weight:bold;margin-bottom:4px;">Shipping Details</div>
          Shipped via: <b>UPS Ground</b> <img src="__IMG_promo_ico_ups__" alt="UPS" height="16" style="vertical-align:middle;border:0;"><br>
          Tracking #: <a href="#" style="color:#003399;">1Z999AA10123456784</a><br>
          Shipped from: Fernley, NV<br>
          Estimated arrival: <b style="color:#009900;">Wednesday, November 4, 2009</b>
        </td>
        <td valign="top" style="padding:10px 12px;line-height:16px;border-left:1px solid #dddddd;">
          <div style="color:#cc6600;font-weight:bold;margin-bottom:4px;">Your package was sent to:</div>
          Brian Miller<br>2418 Fulton Ave Apt 204<br>Sacramento, CA 95825<br>United States
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:14px 0 4px;">
      <table cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:#f6c050;background:linear-gradient(180deg,#fbe09b 0%,#f0b23c 100%);border:1px solid #c58b17;border-radius:3px;padding:4px 14px;"><a href="#" style="color:#000000;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;text-decoration:none;">Track your package</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 0;">
      <div style="color:#cc6600;font-weight:bold;font-size:12px;border-bottom:1px solid #dddddd;padding-bottom:3px;margin-bottom:6px;">Shipment Details</div>
      <table width="100%" cellpadding="4" cellspacing="0" border="0" style="border-collapse:collapse;font-size:11px;">
        <tr style="color:#666666;"><td width="30" style="border-bottom:1px solid #eeeeee;">Qty</td><td style="border-bottom:1px solid #eeeeee;">Item</td><td align="right" style="border-bottom:1px solid #eeeeee;">Price</td></tr>
        <tr><td valign="top">1</td><td><a href="#" style="color:#003399;">Eton FR360 Solarlink Self-Powered AM/FM/NOAA Weather Radio</a><br><span style="color:#666666;font-size:10px;">Sold by: Amazon.com, LLC</span></td><td align="right" valign="top">$49.99</td></tr>
        <tr><td valign="top">1</td><td><a href="#" style="color:#003399;">Sanyo Eneloop AA NiMH Rechargeable Batteries (8-Pack)</a><br><span style="color:#666666;font-size:10px;">Sold by: Amazon.com, LLC</span></td><td align="right" valign="top">$21.49</td></tr>
        <tr><td valign="top">1</td><td><a href="#" style="color:#003399;">The Road (Paperback)</a> &mdash; Cormac McCarthy<br><span style="color:#666666;font-size:10px;">Sold by: Amazon.com, LLC</span></td><td align="right" valign="top">$11.95</td></tr>
      </table>
      <table width="100%" cellpadding="2" cellspacing="0" border="0" style="font-size:11px;border-top:1px solid #dddddd;margin-top:4px;">
        <tr><td align="right">Item Subtotal:</td><td align="right" width="80">$83.43</td></tr>
        <tr><td align="right">Shipping &amp; Handling:</td><td align="right">$0.00</td></tr>
        <tr><td align="right" style="color:#666666;">Free Super Saver Shipping</td><td></td></tr>
        <tr><td align="right">CA Sales Tax:</td><td align="right">$5.88</td></tr>
        <tr><td align="right"><b>Shipment Total:</b></td><td align="right"><b style="color:#990000;">$89.31</b></td></tr>
        <tr><td align="right" style="color:#666666;">Paid by Visa ending in 7194</td><td></td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 6px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:#fffbe6;border:1px solid #e8d78b;padding:7px 10px;font-size:10px;line-height:14px;">Note: Due to ongoing carrier disruptions east of the Rocky Mountains, some third-party Marketplace sellers are temporarily unavailable for California delivery.</td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:10px 0;line-height:15px;">Thank you for shopping with us.<br><b>Amazon.com</b><br><a href="#" style="color:#003399;">http://www.amazon.com</a></td>
  </tr>
  <tr>
    <td style="border-top:1px solid #dddddd;padding:8px 0;font-size:9px;color:#666666;line-height:13px;">
      This email was sent from a notification-only address that cannot accept incoming email. Please do not reply to this message. Unless otherwise noted, items sold by Amazon.com LLC are subject to sales tax in select states in accordance with the applicable laws of that state.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 21 — Friend Rachel Morales (2-message thread)
    {
        "id": "t21",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Re: Halloween party at Chris's?",
        "date_list": "Oct 31",
        "snippet": "hey sorry we bailed early, curfew in midtown starts at 11 now and chris's street was already crawling with CHP. thanks for bringing the chili!...",
        "messages": [
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Rachel Morales <rachel.m.82@gmail.com>",
                "date_full": "Sat, Oct 31, 2009 at 8:05 PM",
                "age_str": "5 days ago",
                "mailed_by": "gmail.com",
                "body": """Hey Rachel, you guys make it home alright? Saw you left your grey hoodie on the back of Chris's couch so I grabbed it before leaving. Let me know when you want me to drop it off.""",
            },
            {
                "sender_name": "Rachel Morales",
                "sender_email": "rachel.m.82@gmail.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Sat, Oct 31, 2009 at 9:12 PM",
                "age_str": "5 days ago",
                "mailed_by": "gmail.com",
                "body": """hey!! yeah we made it back by 10:45, curfew in midtown starts at 11 now and J street already had CHP checkpoints up by the park. didn't feel like getting pulled over in a dumb vampire costume lol.

thanks so much for grabbing my hoodie!! honestly keep it til next week, im working doubles at Sutter General all weekend anyway (we're still getting overflow patients from the Cal Expo camp whenever it drops below 45 at night). Also thanks for bringing the chili, it was awesome.

-rachel""",
            },
        ],
    },

    # 22 — Google Alerts (2009 digest!)
    {
        "id": "t22",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Gov & Alerts"],
        "ad_cat": "finance",
        "subject": 'Google Alert - "Sacramento" OR "Pacific Exchange"',
        "date_list": "Oct 30",
        "snippet": "Google News Alert for: Sacramento OR Pacific Exchange — Interim Congress debates winter heating fuel allocation; Wilshire 5000 finishes flat...",
        "messages": [
            {
                "sender_name": "Google Alerts",
                "sender_email": "googlealerts-noreply@google.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Fri, Oct 30, 2009 at 7:03 AM",
                "age_str": "6 days ago",
                "mailed_by": "google.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px;color:#000000;">
  <tr>
    <td style="padding:0 0 6px;">
      <table cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="bottom"><img src="__IMG_brand_google_sm__" width="75" height="32" alt="Google" style="display:block;border:0;"></td>
        <td valign="bottom" style="padding:0 0 4px 6px;font-size:16px;color:#666666;">Alerts</td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="background:#e5ecf9;border-top:1px solid #3366cc;padding:4px 6px;font-size:13px;">
      <b>News</b> &nbsp;<span style="font-size:12px;">3 new results for <b>&quot;Sacramento&quot; OR &quot;Pacific Exchange&quot;</b></span>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 2px;line-height:16px;">
      <a href="#" style="color:#0000cc;font-size:13px;">Interim Congress debates winter heating fuel reserve for western states</a><br>
      <span style="color:#666666;font-size:12px;">Sacramento Bee - <span style="color:#008000;">Sacramento, CA</span> - 9 hours ago</span><br>
      <span style="font-size:12px;">Lawmakers meeting at the <b>Sacramento</b> Memorial Auditorium heard testimony Thursday from Energy Department officials warning that propane and heating oil shipments to northern Arizona and eastern Nevada face winter bottlenecks ...</span><br>
      <a href="#" style="color:#7777cc;font-size:11px;">See all stories on this topic</a>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 2px;line-height:16px;">
      <a href="#" style="color:#0000cc;font-size:13px;">Wilshire 5000 finishes flat in light San Francisco trading</a><br>
      <span style="color:#666666;font-size:12px;">MarketWatch - <span style="color:#008000;">San Francisco, CA</span> - 14 hours ago</span><br>
      <span style="font-size:12px;">Trading at the <b>Pacific Exchange</b> on Pine Street closed nearly unchanged Thursday ahead of next week's San Francisco Fed Treasury auction, with gold holding near $2,710 an ounce ...</span><br>
      <a href="#" style="color:#7777cc;font-size:11px;">See all stories on this topic</a>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 2px;line-height:16px;">
      <a href="#" style="color:#0000cc;font-size:13px;">Cal Expo camp seeks winter coats and blankets before November rains</a><br>
      <span style="color:#666666;font-size:12px;">KCRA 3 - <span style="color:#008000;">Sacramento, CA</span> - 18 hours ago</span><br>
      <span style="font-size:12px;">Volunteer coordinators at the Cal Expo evacuee shelter say donations have slowed since September even as nighttime temperatures dip into the low 40s ...</span><br>
      <a href="#" style="color:#7777cc;font-size:11px;">See all stories on this topic</a>
    </td>
  </tr>
  <tr>
    <td style="padding:16px 0 0;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="border-top:1px solid #3366cc;background:#e5ecf9;padding:5px 6px;font-size:11px;line-height:15px;">
          This once a day Google Alert is brought to you by Google.<br>
          <a href="#" style="color:#0000cc;">Remove</a> this alert. <a href="#" style="color:#0000cc;">Create</a> another alert. <a href="#" style="color:#0000cc;">Manage</a> your alerts.
        </td>
      </tr></table>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 23 — Sacramento County Ration Booklet Schedule (Oct 29)
    {
        "id": "t23",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Gov & Alerts"],
        "ad_cat": "emergency",
        "subject": "November 2009 Federal Ration Coupon Booklets — Pickup Schedule",
        "date_list": "Oct 29",
        "snippet": "Distribution of November 2009 Federal Ration Booklets (Series C) begins Nov 2. Single adult allotment: 16 Tan (Fuel), 8 Green (Dairy/Eggs)...",
        "messages": [
            {
                "sender_name": "Sacramento County OES",
                "sender_email": "alerts@saccounty-oes.gov",
                "to_str": "subscribers@saccounty-oes.gov",
                "date_full": "Thu, Oct 29, 2009 at 2:10 PM",
                "age_str": "7 days ago",
                "mailed_by": "saccounty-oes.gov",
                "body": """SACRAMENTO COUNTY OFFICE OF EMERGENCY SERVICES
FEDERAL RATION DISTRIBUTION NOTICE — NOVEMBER 2009 (SERIES C)

November 2009 Federal Ration Coupon Booklets will be issued by residential ZIP zone beginning Monday, November 2.

Standard Single-Adult Monthly Allotment (Series C):
  - TAN Coupons (Motor Fuel):         16 coupons (2 gal/coupon at participating stations)
  - GREEN Coupons (Dairy & Eggs):      8 coupons
  - BLUE Coupons (Dry Staples/Rice):   6 coupons

Unused October (Series B) coupons expire at 11:59 PM on November 3, 2009.
Selling ration coupons for cash is a federal misdemeanor; workplace carpool pooling of Tan coupons remains permitted under USDA/DOE Emergency Rule 09-18.

Zone 4 Pickup (95821, 95825, 95608): Arden-Dimick Library, 891 Watt Ave, Mon–Sat 8:00 AM–2:00 PM.""",
            }
        ],
    },

    # 24 — CSUS Bursar Financial Aid / Registration
    {
        "id": "t24",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["CSUS"],
        "ad_cat": "school",
        "subject": "Spring 2010 Priority Registration & Federal Aid Deferment Notice",
        "date_list": "Oct 28",
        "snippet": "California State University, Sacramento — Spring 2010 registration opens Nov 16. Students awaiting federal Stafford/Pell verification from Sacramento...",
        "messages": [
            {
                "sender_name": "Bursar's Office - CSUS",
                "sender_email": "bursar@csus.edu",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Oct 28, 2009 at 10:15 AM",
                "age_str": "8 days ago",
                "mailed_by": "csus.edu",
                "body": """CALIFORNIA STATE UNIVERSITY, SACRAMENTO
Office of the Bursar — Lassen Hall 1001

Dear Brian Miller (ID: 201948210),

Your Spring 2010 Priority Registration appointment opens Monday, November 16, 2009 at 10:30 AM via My Sac State (https://my.csus.edu).

IMPORTANT NOTICE FOR FEDERAL AID RECIPIENTS:
Because the provisional U.S. Department of Education office in Sacramento is still reconstructing pre-February 2009 FAFSA and National Student Loan Data System records formerly housed in Washington, D.C., CSUS has automatically extended all Fall/Spring tuition fee deferments through December 15, 2009. You will NOT be disenrolled while your verification is pending.

Current Account Balance: $0.00 (Fall 2009 Paid)
Parking Permit Renewal (Spring 2010): $156.00

Questions? Visit Lassen Hall Window 3, Mon–Fri 8:30 AM–4:00 PM.""",
            }
        ],
    },

    # 25 — YouTube 2009 New Video Notification
    {
        "id": "t25",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": 'New video from sac_scanner_916: "I-80 Westbound Convoy near Davis 10/26/09"',
        "date_list": "Oct 27",
        "snippet": "YouTube — sac_scanner_916 has uploaded a new video: I-80 Westbound Convoy near Davis 10/26/09 (2:14) Shot from the Mace Blvd overpass...",
        "messages": [
            {
                "sender_name": "YouTube",
                "sender_email": "service@youtube.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Tue, Oct 27, 2009 at 5:44 PM",
                "age_str": "9 days ago",
                "mailed_by": "youtube.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #cccccc;">
  <tr>
    <td style="padding:8px 12px 6px;border-bottom:1px solid #cccccc;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img src="__IMG_brand_youtube__" width="110" height="54" alt="YouTube - Broadcast Yourself" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:11px;color:#666666;">New Subscription Videos</td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 14px 4px;line-height:16px;">
      <p style="margin:0 0 4px;">Dear bmiller79,</p>
      <p style="margin:0 0 10px;"><a href="#" style="color:#0033cc;font-weight:bold;">sac_scanner_916</a> has uploaded a new video.</p>
    </td>
  </tr>
  <tr>
    <td style="padding:0 14px 12px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e2e2e2;border-bottom:1px solid #e2e2e2;"><tr>
        <td width="132" valign="top" style="padding:10px 12px 10px 0;">
          <div style="position:relative;width:120px;height:90px;border:1px solid #999999;">
            <img src="__IMG_brand_yt_convoy__" width="120" height="90" alt="I-80 Westbound Convoy near Davis 10/26/09" style="display:block;border:0;">
            <span style="position:absolute;right:2px;bottom:2px;background:#000000;color:#ffffff;font-size:10px;font-weight:bold;padding:0 3px;line-height:13px;opacity:0.85;">2:14</span>
          </div>
        </td>
        <td valign="top" style="padding:10px 0;line-height:16px;">
          <a href="#" style="color:#0033cc;font-weight:bold;font-size:13px;">I-80 Westbound Convoy near Davis 10/26/09</a><br>
          <span style="font-size:11px;color:#333333;">Shot from the Mace Blvd overpass around 4:15pm on my Canon SD1100. Counted 14 flatbeds heading west toward Travis/Fairfield...</span><br>
          <span style="font-size:11px;color:#666666;">From: <a href="#" style="color:#0033cc;">sac_scanner_916</a> &nbsp;|&nbsp; Added: October 27, 2009</span><br>
          <span style="color:#999999;font-size:12px;letter-spacing:-1px;">&#9733;&#9733;&#9733;&#9733;&#9733;</span> <span style="font-size:11px;color:#666666;">418 views</span>
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:0 14px 12px;font-size:11px;color:#333333;line-height:15px;">
      Watch it now: <a href="#" style="color:#0033cc;">http://www.youtube.com/watch?v=9kX4mPqR82w</a>
    </td>
  </tr>
  <tr>
    <td style="background:#eeeeee;border-top:1px solid #cccccc;padding:8px 14px;font-size:10px;color:#666666;line-height:14px;">
      You received this email because you subscribed to sac_scanner_916's videos. To change your email preferences, <a href="#" style="color:#0033cc;">click here</a>.<br>
      &copy; 2009 YouTube, LLC &bull; 901 Cherry Ave, San Bruno, CA 94066
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 26 — eBay Outbid Notification (Page 2!)
    {
        "id": "t26",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "emergency",
        "subject": "You've been outbid! Sony ICF-SW7600GR Shortwave Receiver",
        "date_list": "Oct 26",
        "snippet": "eBay — Someone else has outbid you on Sony ICF-SW7600GR AM/FM Shortwave World Band Receiver. Current bid: $182.50 (San Jose, CA)...",
        "messages": [
            {
                "sender_name": "eBay",
                "sender_email": "ebay@ebay.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Oct 26, 2009 at 8:19 PM",
                "age_str": "10 days ago",
                "mailed_by": "ebay.com",
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,Verdana,sans-serif;font-size:12px;color:#333333;background:#ffffff;">
  <tr>
    <td style="background:#f4f4f4;border:1px solid #dddddd;padding:5px 8px;font-size:10px;color:#666666;line-height:13px;">
      eBay sent this message to Brian Miller (bmiller79).<br>Your registered name is included to show this message originated from eBay. <a href="#" style="color:#0033cc;">Learn more</a>.
    </td>
  </tr>
  <tr>
    <td style="padding:10px 0 6px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="bottom"><img src="__IMG_brand_ebay__" width="96" height="40" alt="eBay" style="display:block;border:0;"></td>
        <td align="right" valign="bottom" style="font-size:11px;"><a href="#" style="color:#0033cc;">My eBay</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="background:#ffffcc;border:1px solid #f0d85a;padding:7px 10px;">
      <span style="font-size:15px;font-weight:bold;color:#cc0000;">You've been outbid!</span>
      <span style="font-size:11px;color:#333333;">&nbsp; Bid again before the listing ends.</span>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 0 6px;line-height:16px;">
      Dear bmiller79,<br><br>
      Another bidder has placed a higher maximum bid on the following item. You can still win &mdash; place a new bid now.
    </td>
  </tr>
  <tr>
    <td style="padding:6px 0 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #cccccc;"><tr>
        <td width="104" valign="top" style="padding:10px;"><a href="#"><img src="__IMG_brand_ebay_sony__" width="92" height="69" alt="Sony ICF-SW7600GR" style="display:block;border:1px solid #cccccc;"></a></td>
        <td valign="top" style="padding:10px 10px 10px 0;line-height:17px;">
          <a href="#" style="color:#0033cc;font-weight:bold;">Sony ICF-SW7600GR AM/FM Shortwave World Band Receiver (Mint w/ Box)</a><br>
          <table cellpadding="0" cellspacing="0" border="0" style="font-size:11px;margin-top:4px;line-height:17px;">
            <tr><td style="color:#666666;padding-right:10px;">Current bid:</td><td><b style="font-size:13px;">US $182.50</b></td></tr>
            <tr><td style="color:#666666;padding-right:10px;">Your maximum bid:</td><td>US $175.00</td></tr>
            <tr><td style="color:#666666;padding-right:10px;">Time left:</td><td><b style="color:#cc0000;">1d 4h</b></td></tr>
            <tr><td style="color:#666666;padding-right:10px;">Item number:</td><td>270474819204</td></tr>
            <tr><td style="color:#666666;padding-right:10px;">Item location:</td><td>San Jose, CA</td></tr>
            <tr><td style="color:#666666;padding-right:10px;">Ships to:</td><td>US West Coast &amp; Canada only</td></tr>
          </table>
          <table cellpadding="0" cellspacing="0" border="0" style="margin-top:9px;"><tr>
            <td style="background:#2d5fb0;background:linear-gradient(180deg,#5d8bd6 0%,#1e4a94 100%);border:1px solid #1a3f80;border-radius:3px;padding:4px 16px;"><a href="#" style="color:#ffffff;font-weight:bold;font-size:12px;text-decoration:none;">Bid now</a></td>
          </tr></table>
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:2px 0 12px;font-size:11px;line-height:15px;">
      <a href="#" style="color:#0033cc;">http://cgi.ebay.com/ws/eBayISAPI.dll?ViewItem&amp;item=270474819204</a>
    </td>
  </tr>
  <tr>
    <td style="border-top:1px solid #cccccc;padding:9px 0;font-size:10px;color:#666666;line-height:14px;">
      <b>Email reference id:</b> [#a05-k2bnq7tyo1#]_[#4f8e1a9cd2b84d27a6e30d912c5b77f0#]<br>
      We don't check this mailbox, so please don't reply to this message. If you have a question, go to <a href="#" style="color:#0033cc;">Help</a>.<br>
      Learn how you can protect yourself from spoof (fake) emails at: <a href="#" style="color:#0033cc;">http://pages.ebay.com/education/spooftutorial</a><br><br>
      Copyright &copy; 2009 eBay Inc. All Rights Reserved. Designated trademarks and brands are the property of their respective owners. eBay and the eBay logo are trademarks of eBay Inc. eBay Inc. is located at 2145 Hamilton Avenue, San Jose, CA 95125.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 27 — Newegg.com Order Confirmation (Page 2!)
    {
        "id": "t27",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "gaming",
        "subject": "Newegg.com - Order Confirmation (Order #88412904)",
        "date_list": "Oct 24",
        "snippet": "Thank you for shopping at Newegg.com! Ships from City of Industry, CA: WD Caviar Blue 500GB SATA, APC Back-UPS ES 550VA Battery Backup...",
        "messages": [
            {
                "sender_name": "Newegg.com",
                "sender_email": "info@newegg.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Sat, Oct 24, 2009 at 1:05 PM",
                "age_str": "12 days ago",
                "mailed_by": "newegg.com",
                "html_body": """<table width="580" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,Verdana,sans-serif;font-size:11px;color:#333333;background:#ffffff;border:1px solid #c5c5c5;">
  <tr>
    <td style="padding:6px 12px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img src="__IMG_brand_newegg__" width="110" height="54" alt="Newegg.com" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:11px;"><a href="#" style="color:#003366;">My Account</a> &nbsp;|&nbsp; <a href="#" style="color:#003366;">Order History</a> &nbsp;|&nbsp; <a href="#" style="color:#003366;">Help</a></td>
      </tr></table>
    </td>
  </tr>
  <tr><td style="background:#003366;color:#ffffff;padding:6px 12px;font-size:14px;font-weight:bold;border-bottom:3px solid #f58220;">Order Confirmation</td></tr>
  <tr>
    <td style="padding:12px 14px 6px;line-height:16px;">
      Dear Brian Miller,<br><br>
      Thank you for shopping at Newegg.com. Your order has been received and is now being processed. You will receive a shipping notice with your tracking number once your order leaves our warehouse.
    </td>
  </tr>
  <tr>
    <td style="padding:6px 14px;">
      <table width="100%" cellpadding="5" cellspacing="0" border="0" style="border-collapse:collapse;font-size:11px;border:1px solid #c9d7e8;">
        <tr style="background:#e9f0f8;"><td colspan="2" style="font-weight:bold;color:#003366;border-bottom:1px solid #c9d7e8;">Order Summary</td><td colspan="2" style="font-weight:bold;color:#003366;border-bottom:1px solid #c9d7e8;border-left:1px solid #c9d7e8;">Shipping Address</td></tr>
        <tr><td style="color:#666666;">Order #:</td><td><b>88412904</b></td><td rowspan="4" colspan="2" valign="top" style="border-left:1px solid #c9d7e8;line-height:15px;">Brian Miller<br>2418 Fulton Ave Apt 204<br>Sacramento, CA 95825<br>USA</td></tr>
        <tr><td style="color:#666666;">Order Date:</td><td>10/24/2009 1:04:19 PM PST</td></tr>
        <tr><td style="color:#666666;">Warehouse:</td><td>City of Industry, CA</td></tr>
        <tr><td style="color:#666666;">Payment:</td><td><img src="__IMG_promo_pay_visa__" alt="Visa" height="14" style="vertical-align:middle;border:0;"> ending in 7194</td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 14px;">
      <table width="100%" cellpadding="5" cellspacing="0" border="0" style="border-collapse:collapse;font-size:11px;border:1px solid #c9d7e8;">
        <tr style="background:#e9f0f8;color:#003366;font-weight:bold;">
          <td style="border-bottom:1px solid #c9d7e8;">Item #</td><td style="border-bottom:1px solid #c9d7e8;">Description</td><td align="center" style="border-bottom:1px solid #c9d7e8;">Qty</td><td align="right" nowrap style="border-bottom:1px solid #c9d7e8;white-space:nowrap;">Unit Price</td><td align="right" nowrap style="border-bottom:1px solid #c9d7e8;white-space:nowrap;">Ext. Price</td>
        </tr>
        <tr><td valign="top" style="border-bottom:1px solid #eeeeee;font-size:10px;">N82E16822136073</td><td style="border-bottom:1px solid #eeeeee;"><a href="#" style="color:#003366;">Western Digital Caviar Blue WD5000AAKS 500GB 7200 RPM SATA 3.0Gb/s 3.5&quot; Internal Hard Drive -Bare Drive</a></td><td align="center" valign="top" style="border-bottom:1px solid #eeeeee;">1</td><td align="right" valign="top" style="border-bottom:1px solid #eeeeee;">$54.99</td><td align="right" valign="top" style="border-bottom:1px solid #eeeeee;">$54.99</td></tr>
        <tr><td valign="top" style="font-size:10px;">N82E16842101311</td><td><a href="#" style="color:#003366;">APC Back-UPS ES 550VA 8-Outlet Battery Backup Surge Protector</a></td><td align="center" valign="top">1</td><td align="right" valign="top">$64.99</td><td align="right" valign="top">$64.99</td></tr>
      </table>
      <table width="100%" cellpadding="3" cellspacing="0" border="0" style="font-size:11px;margin-top:6px;">
        <tr><td align="right">Subtotal:</td><td align="right" width="80">$119.98</td></tr>
        <tr><td align="right">Tax (CA):</td><td align="right">$10.50</td></tr>
        <tr><td align="right"><img src="__IMG_promo_ico_ups__" alt="UPS" height="14" style="vertical-align:middle;border:0;"> UPS 3-Day:</td><td align="right">$7.99</td></tr>
        <tr><td align="right" style="font-size:13px;font-weight:bold;">Grand Total:</td><td align="right" style="font-size:13px;font-weight:bold;color:#cc3300;">$138.47</td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 14px 12px;line-height:15px;">
      You can check the status of your order at any time by visiting <a href="#" style="color:#003366;">My Account &gt; Order History</a>.<br>Thank you for your business!
    </td>
  </tr>
  <tr>
    <td style="background:#f2f2f2;border-top:1px solid #dddddd;padding:8px 14px;font-size:10px;color:#777777;line-height:14px;">
      <b style="color:#f58220;font-style:italic;">Once You Know, You Newegg.</b><sup>&reg;</sup><br>
      Please do not reply to this email. &copy; 2000-2009 Newegg Inc. All rights reserved. 16839 E. Gale Ave., City of Industry, CA 91745.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 28 — California DMV Smog & Registration Renewal (mundane bureaucracy!)
    {
        "id": "t28",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Gov & Alerts"],
        "ad_cat": "default",
        "subject": "Vehicle Registration Renewal Reminder - 2002 Subaru Outback",
        "date_list": "Oct 21",
        "snippet": "California Department of Motor Vehicles — Your registration for license plate 5KTR812 expires 12/14/2009. Amount due: $168.00. SMOG required...",
        "messages": [
            {
                "sender_name": "CA DMV Online",
                "sender_email": "noreply@dmv.ca.gov",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Oct 21, 2009 at 9:00 AM",
                "age_str": "15 days ago",
                "mailed_by": "dmv.ca.gov",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #b5b5b5;">
  <tr>
    <td style="background:#003366;padding:8px 14px;border-bottom:4px solid #c99700;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="58" valign="middle"><img src="__IMG_brand_dmv__" width="50" height="50" alt="California DMV" style="display:block;border:0;background:#ffffff;border-radius:25px;"></td>
        <td valign="middle" style="padding-left:10px;color:#ffffff;line-height:16px;"><span style="font-size:10px;color:#d9c27a;letter-spacing:1px;">STATE OF CALIFORNIA</span><br><b style="font-size:15px;">Department of Motor Vehicles</b></td>
        <td align="right" valign="middle" style="font-size:10px;color:#c9d6e6;">www.dmv.ca.gov</td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:14px 16px 4px;line-height:16px;">
      <div style="font-size:14px;font-weight:bold;color:#003366;margin-bottom:10px;">Vehicle Registration Renewal Reminder</div>
      <p style="margin:0 0 10px;">This is a courtesy reminder that the registration for the vehicle listed below is due for renewal.</p>
      <table width="100%" cellpadding="5" cellspacing="0" border="0" style="border-collapse:collapse;font-size:12px;border:1px solid #cccccc;margin-bottom:12px;">
        <tr><td width="42%" style="background:#f0f0f0;border-bottom:1px solid #dddddd;font-weight:bold;">License Plate</td><td style="border-bottom:1px solid #dddddd;font-family:'Courier New',monospace;font-weight:bold;">5KTR812</td></tr>
        <tr><td style="background:#f0f0f0;border-bottom:1px solid #dddddd;font-weight:bold;">Vehicle</td><td style="border-bottom:1px solid #dddddd;">2002 SUBARU OUTBACK WGN</td></tr>
        <tr><td style="background:#f0f0f0;border-bottom:1px solid #dddddd;font-weight:bold;">Expiration Date</td><td style="border-bottom:1px solid #dddddd;">12/14/2009</td></tr>
        <tr><td style="background:#f0f0f0;border-bottom:1px solid #dddddd;font-weight:bold;">Renewal Fee</td><td style="border-bottom:1px solid #dddddd;"><b>$168.00</b></td></tr>
        <tr><td style="background:#f0f0f0;font-weight:bold;">Smog Certification</td><td><b style="color:#cc0000;">REQUIRED</b> &mdash; Test-Only Station</td></tr>
      </table>
      <p style="margin:0 0 10px;">A valid California Smog Check certificate must be electronically transmitted before your 2010 registration sticker can be issued. Proof of current California liability insurance is also required on file.</p>
      <table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr>
        <td style="background:#003366;border:1px solid #00264d;padding:5px 14px;"><a href="#" style="color:#ffffff;font-weight:bold;font-size:12px;text-decoration:none;">Renew Online</a></td>
      </tr></table>
      <p style="margin:0 0 12px;font-size:11px;color:#555555;">You may also renew by mail to DMV Renewal, P.O. Box 942894, Sacramento, CA 94294, or at a DMV Now kiosk.</p>
    </td>
  </tr>
  <tr>
    <td style="background:#eeeeee;border-top:1px solid #cccccc;padding:8px 16px;font-size:10px;color:#666666;line-height:13px;">
      This is an automated message from the California Department of Motor Vehicles. Please do not reply to this email.<br>
      Copyright &copy; 2009 State of California. <a href="#" style="color:#666666;">Conditions of Use</a> | <a href="#" style="color:#666666;">Privacy Policy</a>
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 29 — Blockbuster Online Promo (peak 2009 nostalgia!)
    {
        "id": "t29",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "default",
        "subject": "Rent Up to 3 Movies at a Time — First 2 Weeks FREE!",
        "date_list": "Oct 19",
        "snippet": "BLOCKBUSTER Total Access — Exchange DVDs by mail OR in-store at any California Blockbuster location! Watch Star Trek, District 9 & more...",
        "messages": [
            {
                "sender_name": "Blockbuster Online",
                "sender_email": "offers@blockbuster.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Oct 19, 2009 at 11:30 AM",
                "age_str": "17 days ago",
                "mailed_by": "email.blockbuster.com",
                "has_blocked_images": True,
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #9aa9c6;">
  <tr>
    <td style="background:#0d3c8c;padding:8px 14px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img data-blocked-src="__IMG_brand_blockbuster__" width="99" height="60" alt="BLOCKBUSTER" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="color:#ffffff;font-size:11px;line-height:15px;"><b style="font-size:16px;color:#ffcc00;">TOTAL ACCESS</b><br>Movies by mail. Returns in store.</td>
      </tr></table>
    </td>
  </tr>
  <tr><td align="center" style="background:#ffcc00;color:#0d3c8c;padding:8px 10px;font-size:20px;font-weight:bold;letter-spacing:0.5px;">TRY IT FREE FOR 2 WEEKS!</td></tr>
  <tr>
    <td style="padding:14px 16px 6px;line-height:17px;">
      <b style="font-size:14px;">Tired of waiting for the mail?</b><br>
      With BLOCKBUSTER Total Access, return your mail DVDs at your neighborhood Sacramento Blockbuster store and walk out with a new movie the same night! Rent up to 3 movies at a time.
    </td>
  </tr>
  <tr>
    <td style="padding:6px 10px;">
      <div style="padding:0 6px 4px;font-weight:bold;color:#0d3c8c;font-size:13px;">New Releases Coming This Month</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e8eef8;">
        <tr><td width="50%" valign="top" style="padding:6px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #c6d2e6;"><tr><td style="padding:8px 10px;line-height:15px;"><b style="color:#0d3c8c;font-size:13px;">Star Trek</b><br><span style="font-size:11px;color:#666666;">PG-13 &bull; Paramount</span><br><a href="#" style="color:#0d3c8c;font-size:11px;font-weight:bold;">+ Add to Queue</a></td></tr></table></td><td width="50%" valign="top" style="padding:6px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #c6d2e6;"><tr><td style="padding:8px 10px;line-height:15px;"><b style="color:#0d3c8c;font-size:13px;">Up</b><br><span style="font-size:11px;color:#666666;">PG &bull; Disney/Pixar</span><br><a href="#" style="color:#0d3c8c;font-size:11px;font-weight:bold;">+ Add to Queue</a></td></tr></table></td></tr>
        <tr><td width="50%" valign="top" style="padding:6px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #c6d2e6;"><tr><td style="padding:8px 10px;line-height:15px;"><b style="color:#0d3c8c;font-size:13px;">Public Enemies</b><br><span style="font-size:11px;color:#666666;">R &bull; Universal</span><br><a href="#" style="color:#0d3c8c;font-size:11px;font-weight:bold;">+ Add to Queue</a></td></tr></table></td><td width="50%" valign="top" style="padding:6px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #c6d2e6;"><tr><td style="padding:8px 10px;line-height:15px;"><b style="color:#0d3c8c;font-size:13px;">The Hangover</b><br><span style="font-size:11px;color:#666666;">R &bull; Warner Bros.</span><br><a href="#" style="color:#0d3c8c;font-size:11px;font-weight:bold;">+ Add to Queue</a></td></tr></table></td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td align="center" style="padding:14px 10px 16px;">
      <table cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:#ffcc00;border:1px solid #c79a00;padding:8px 24px;"><a href="#" style="color:#0d3c8c;font-weight:bold;font-size:15px;text-decoration:none;">Start Your Free Trial &raquo;</a></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="background:#f0f0f0;border-top:1px solid #cccccc;padding:8px 14px;font-size:9px;color:#777777;line-height:13px;">
      Free trial for new members only. Credit card required. After free trial, membership automatically continues at then-current rate unless cancelled. In-store exchanges at participating locations only.<br>
      You are receiving this email because you registered at blockbuster.com. <a href="#" style="color:#777777;">Unsubscribe</a> | <a href="#" style="color:#777777;">Privacy</a><br>
      BLOCKBUSTER name, design and related marks are trademarks of Blockbuster Inc. &copy; 2009 Blockbuster Inc. 1201 Elm Street, Dallas, TX 75270.
    </td>
  </tr>
</table>""",
            }
        ],
    },

    # 30 — Haunting Starred Thread: Uncle Ray in Worcester, Massachusetts (last heard Feb 27, 2009!)
    {
        "id": "t30",
        "folder": "inbox",
        "unread": False,
        "starred": True,
        "labels": ["Family"],
        "ad_cat": "default",
        "subject": "Re: Checking in from Worcester",
        "date_list": "Jun 4",
        "snippet": "Still checking this thread. If you guys got out to Vermont or up into Canada and can get to a library computer, call Mom's cell or email me here...",
        "messages": [
            {
                "sender_name": "Ray Miller",
                "sender_email": "ray.miller.ma@verizon.net",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Fri, Feb 27, 2009 at 6:41 PM",
                "age_str": "8 months ago",
                "mailed_by": "verizon.net",
                "body": """Hey Brian,

Got your email from last week, sorry it took a few days. Verizon DSL has been going up and down here since Tuesday night. We are doing alright — still have oil heat and plenty of stuff in the basement freezer.

Things look pretty strange out on the roads though. They put Humvees at the I-290 ramps and closed the Mass Pike heading east into Boston. Weirdest thing happened this morning: Aunt Carol went to Shaw's for milk and bread and her debit card got declined at the register. The store manager told her all the banks in Massachusetts froze women's accounts overnight because of some emergency order out of Washington. Everybody in the checkout line thought it was a computer glitch. I had to go down there with cash.

Anyway, don't let your mom worry too much, we're staying put at the house and I'll try calling Sunday night once the phone circuits stop jamming up. Hope school is going well out in California.

Love,
Uncle Ray""",
            },
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Ray Miller <ray.miller.ma@verizon.net>",
                "date_full": "Thu, Mar 12, 2009 at 9:14 PM",
                "age_str": "7 months ago",
                "mailed_by": "gmail.com",
                "body": """Uncle Ray,

Mom hasn't heard from you guys since the 27th and your home phone just gives a fast busy signal. Did you get my voicemail? Please email back even just one line when the internet comes back up so we know you and Aunt Carol are okay.

-Brian""",
            },
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Ray Miller <ray.miller.ma@verizon.net>",
                "date_full": "Thu, Jun 4, 2009 at 11:52 PM",
                "age_str": "5 months ago",
                "mailed_by": "gmail.com",
                "body": """Still checking this thread just in case. If you guys got out to Vermont or up across the border into Canada and can get to a library computer, call Mom's cell or email me here. Thinking about you both.

-Brian""",
            },
        ],
    },

    # ================= SENT MAIL (standalone) =================
    {
        "id": "t31",
        "folder": "sent",
        "unread": False,
        "starred": False,
        "labels": ["Receipts"],
        "ad_cat": "default",
        "subject": "November rent check - Apt 204",
        "date_list": "Nov 1",
        "snippet": "Hi Mr. Delgado, Just letting you know I dropped the November rent check ($785) in the office mail slot this morning...",
        "messages": [
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Carlos Delgado <oakparkmgmt@sbcglobal.net>",
                "date_full": "Sun, Nov 1, 2009 at 9:10 AM",
                "age_str": "4 days ago",
                "mailed_by": "gmail.com",
                "body": """Hi Mr. Delgado,

Just letting you know I dropped the November rent check ($785) in the office mail slot this morning. Also the hallway fluorescent bulb outside 204 has been flickering nonstop whenever you have a spare.

Thanks,
Brian Miller
Apt 204""",
            }
        ],
    },
    {
        "id": "t32",
        "folder": "sent",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Re: Kings game Friday?",
        "date_list": "Oct 29",
        "snippet": "cant make it to arco, gas is $5.40 at the chevron on fair oaks and im saving my tan coupons for getting down to fresno next month...",
        "messages": [
            {
                "sender_name": "Brian Miller",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "to_str": "Dave Kowalski <dkowalski81@yahoo.com>",
                "date_full": "Thu, Oct 29, 2009 at 8:22 PM",
                "age_str": "7 days ago",
                "mailed_by": "gmail.com",
                "body": """cant make it to arco man, gas is $5.40 at the chevron on fair oaks and im saving my tan coupons for driving down to mom's for thanksgiving. come over here we can watch it on channel 10 and order a pizza from round table

-b""",
            }
        ],
    },

    # ================= DRAFTS =================
    {
        "id": "t33",
        "folder": "drafts",
        "unread": False,
        "starred": False,
        "labels": ["Family"],
        "ad_cat": "default",
        "subject": "Re: Red Bluff crossing / coming down for Thanksgiving?",
        "date_list": "3:55 pm",
        "snippet": "Hey Jen, Mom just emailed me saying Red Bluff is backed up 4 hours. If you decide to drive down anyway, don't take I-5 after dark...",
        "messages": [
            {
                "sender_name": "Draft",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "is_draft": True,
                "to_str": "Jen Miller <jen.miller.pdx@gmail.com>",
                "date_full": "Thu, Nov 5, 2009 at 3:55 PM (Draft)",
                "age_str": "35 minutes ago",
                "body": """Hey Jen,

Mom just emailed me saying Red Bluff is backed up 4 hours. If you decide to drive down anyway, don't take I-5 after dark — Dave's brother said Jefferson troopers are stopping every out-of-state plate south of Yreka to check """,
            }
        ],
    },
    {
        "id": "t34",
        "folder": "drafts",
        "unread": False,
        "starred": False,
        "labels": ["CSUS"],
        "ad_cat": "school",
        "subject": "Question about Lab 6 DEM raster",
        "date_list": "Nov 4",
        "snippet": "Hi Prof. Takahashi, I tried downloading the American River watershed DEM from the USGS site before I remembered...",
        "messages": [
            {
                "sender_name": "Draft",
                "sender_email": "bmiller79@gmail.com",
                "is_me": True,
                "is_draft": True,
                "to_str": "Takahashi, Hiroshi <htakahashi@csus.edu>",
                "date_full": "Wed, Nov 4, 2009 at 2:08 PM (Draft)",
                "age_str": "1 day ago",
                "body": """Hi Prof. Takahashi,

I tried downloading the American River watershed DEM from the USGS site before I remembered """,
            }
        ],
    },

    # ================= SPAM (6 classic 2009 spam/phishing emails!) =================
    {
        "id": "t35",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "URGENT & CONFIDENTIAL: $14,500,000 USD DEPOSIT IN SAFEKEEPING",
        "date_list": "1:09 pm",
        "snippet": "DEAR SIR/MADAM, I AM BARRISTER EMMANUEL OKAFOR SOLICITOR IN LONDON. MY LATE CLIENT AN AMERICAN CONTRACTOR WHO PERISHED IN THE WASHINGTON...",
        "messages": [
            {
                "sender_name": "Barrister Emmanuel Okafor",
                "sender_email": "e.okafor_chambers88@live.co.uk",
                "to_str": "undisclosed-recipients:;",
                "date_full": "Thu, Nov 5, 2009 at 1:09 PM",
                "age_str": "3 hours ago",
                "mailed_by": "live.co.uk",
                "body": """DEAR SIR / MADAM,

PLEASE ACCEPT MY APOLOGIES FOR THIS UNSOLICITED MESSAGE. I AM BARRISTER EMMANUEL OKAFOR, PERSONAL ATTORNEY TO MR. RICHARD MILLER (SAME SURNAME AS YOURS!), AN AMERICAN ENGINEERING CONTRACTOR WHO TRAGICALLY PERISHED DURING THE FEBRUARY 2009 EVENTS IN WASHINGTON D.C.

BEFORE HIS UNTIMELY PASSING, MY LATE CLIENT DEPOSITED THE SUM OF FOURTEEN MILLION FIVE HUNDRED THOUSAND UNITED STATES DOLLARS ($14,500,000.00 USD) IN A PRIVATE SECURITY BANK VAULT IN ZURICH, SWITZERLAND.

BECAUSE ALL OFFICIAL RECORDS IN WASHINGTON ARE NOW CLOSED, THE BANK HAS GIVEN ME 14 DAYS TO PRESENT A NEXT-OF-KIN OR THE FUNDS WILL BE CONFISCATED. I WISH TO PRESENT YOU AS THE BENEFICIARY SO WE MAY SHARE THE SUM 60% FOR ME AND 40% FOR YOU.

PLEASE REPLY URGENTLY WITH YOUR FULL NAME, TELEPHONE NUMBER, AND WESTERN UNION DETAILS.

GOD BLESS YOU,
BARRISTER E. OKAFOR ESQ.""",
            }
        ],
    },
    {
        "id": "t36",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "wellness",
        "subject": "R3: Cheap V1agra, C1alis & FDA Potassium Iodide 130mg!! No Rx!!",
        "date_list": "7:42 am",
        "snippet": "CANADIAN MAPLE PHARMACY — Best pr1ces online! V1agra $1.29/pill, C1alis $1.65/pill, PLUS 130mg KI Rad1ation Tablets in st0ck! Sh1ps from Vancouver BC!",
        "messages": [
            {
                "sender_name": "Canadian Health & Rx",
                "sender_email": "orders@maple-rx-direct2009.biz",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Thu, Nov 5, 2009 at 7:42 AM",
                "age_str": "9 hours ago",
                "mailed_by": "maple-rx-direct2009.biz",
                "body": """*** CANADIAN MAPLE DIRECT PHARMACY — DISCREET WEST COAST DELIVERY ***

Worried about the news?? Dont pay $90 on Craiglist!!
We have GENUINE 130mg Potass1um Iod1de (KI) tablets IN STOCK TODAY + ALL YOUR FAVORITE MEN'S HEALTH MEDS!!

  - Gener1c V1agra 100mg .......... $1.29 / pill
  - Gener1c C1alis 20mg ........... $1.65 / pill
  - Potass1um Iod1de 130mg (14pk) . $19.95 (LIMIT 10 PACKS)
  - Amb1en / Xan@x ................ NO PRESCRIPTION NEEDED!!

Ships FAST via Canada Post Air from Vanc0uver, B.C. directly to California, Arizona & Oregon!
>>> CLICK HERE: http://www.maple-rx-direct2009.biz/?ref=8821 <<<""",
            }
        ],
    },
    {
        "id": "t37",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "finance",
        "subject": "URGENT: Your Account Has Been Flagged Under Emergency Banking Order 09-12",
        "date_list": "Nov 4",
        "snippet": "Dear Wells Fargo Customer, Your checking account has been temporarily frozen under Federal Emergency Banking Order 09-12. Verify your ATM PIN...",
        "messages": [
            {
                "sender_name": "Wells Fargo Security Dept",
                "sender_email": "security-verify@wellsfargo-confirm-ca.info",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 10:19 PM",
                "age_str": "18 hours ago",
                "mailed_by": "wellsfargo-confirm-ca.info",
                "has_blocked_images": True,
                "html_body": """<div style="width:540px;font-family:Arial,sans-serif;font-size:13px;color:#000;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #999;">
<tr><td style="background:#b31e30;padding:6px 10px;"><img data-blocked-src="__IMG_brand_wellsfargo__" width="40" height="40" alt="Wells Fargo" style="vertical-align:middle;border:0;"> <font color="#ffffff" size="4" face="Times New Roman"><b>Wells Fargo Security Center</b></font></td></tr>
<tr><td style="padding:14px 14px 4px;">
<p>Dear Wells Fargo Online Customer,</p>
<p>Due to Federal Emergency Banking Order 09-12 your account have been flagged for mandatory western zone re-verification. If you do not confirm your identity within <font color="red"><b>24 hours</b></font> your funds will be transferred to federal holding.</p>
<p>Please click the secure link below to enter your:</p>
<ul>
<li>Online Banking Username &amp; Password</li>
<li>16-Digit Debit Card Number &amp; 4-Digit ATM PIN</li>
<li>Social Security Number</li>
</ul>
<p align="center"><font size="4"><b><a href="#" style="color:#0000ff;">VERIFY NOW</a></b></font><br><font size="1" color="#0000ff"><u>http://208.113.149.72/wellsfargo-ca-verify/login.php</u></font></p>
<p>Wells Fargo Security Team</p>
</td></tr>
<tr><td style="background:#eeeeee;padding:5px 10px;font-size:10px;color:#666;">&copy; 2008 Wells Fargo Bank N.A. All right reserved. Member FDIC</td></tr>
</table>
</div>""",
            }
        ],
    },
    {
        "id": "t38",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Single Mom Makes $3,480/Week Working From Home Using Google!!",
        "date_list": "Nov 4",
        "snippet": "LOCAL SACRAMENTO MOM DISCOVERS SIMPLE GOOGLE LOOPHOLE! Even in this economy, ordinary people are earning $74/hr posting links from home...",
        "messages": [
            {
                "sender_name": "Jenna's Home Income",
                "sender_email": "jenna.riches2009@yahoo.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Wed, Nov 4, 2009 at 3:02 PM",
                "age_str": "1 day ago",
                "mailed_by": "yahoo.com",
                "body": """Hi neighbor!

Did you see the special report on Channel 3?! After getting laid off in March, local Sacramento mom Julie T. started using a simple 3-step Google Kit from her kitchen table and made $3,480 LAST WEEK ALONE!

No selling! No cold calling! Works anywhere you have internet access!
Only 4 spots left for California residents — pay just $1.95 S&H for your starter CD-ROM!

Visit: http://www.google-cash-blueprint2009.info/sacramento""",
            }
        ],
    },
    {
        "id": "t39",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "wellness",
        "subject": "DOCTORS HATE THIS: Pink Himalayan Salt Blocks Radiation + FREE Aromatherapy Kit!",
        "date_list": "Nov 3",
        "snippet": "SECRET ANCIENT HIMALAYAN CRYSTAL REMEDY! Why pay for expensive filters when 100% pure Himalayan Rock Salt & Essential Oils cleanse toxins...",
        "messages": [
            {
                "sender_name": "Pure Himalayan Miracle",
                "sender_email": "promo@rocksalt-radiation-shield.info",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Tue, Nov 3, 2009 at 11:55 PM",
                "age_str": "2 days ago",
                "mailed_by": "rocksalt-radiation-shield.info",
                "body": """*** BIG PHARMA DOESN'T WANT YOU TO READ THIS ***

Did you know 250-million-year-old Himalayan Pink Crystal Salt contains 84 trace minerals that form an invisible NEGATIVE-ION SHIELD around your home??

Combine our Jumbo 15-lb Himalayan Rock Salt Lamp with our Miracle Eucalyptus & Tea Tree Aromatherapy Vaporizer and sleep soundly no matter what happens on the news!

SPECIAL CRISIS PRICING: BUY 1 GET 2 FREE ($39.95 + $19.95 S&H)!!
ORDER BEFORE STOCK RUNS OUT: http://www.rocksalt-radiation-shield.info/offer99""",
            }
        ],
    },
    {
        "id": "t40",
        "folder": "spam",
        "unread": True,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "CONGRATULATIONS bmiller79@gmail.com! Claim Your FREE 32GB iPod Touch!",
        "date_list": "Nov 2",
        "snippet": "You have been selected as our November winner! Complete just 2 quick sponsor offers (Blockbuster, Columbia House) to receive your FREE iPod Touch!",
        "messages": [
            {
                "sender_name": "RewardZone USA",
                "sender_email": "win@rewardzone-usa-2009.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Mon, Nov 2, 2009 at 4:11 PM",
                "age_str": "3 days ago",
                "mailed_by": "rewardzone-usa-2009.com",
                "body": """CONGRATULATIONS bmiller79@gmail.com!!

Your email address was randomly selected to receive a BRAND NEW Apple iPod Touch 32GB (3rd Generation) absolutely FREE!!

Simply verify your Sacramento shipping address and complete 2 Silver Sponsor Offers (like FreeCreditReport.com or Columbia House DVD Club) to claim your prize before midnight!

CLAIM NOW >>> http://www.rewardzone-usa-2009.com/claim?u=bmiller79""",
            }
        ],
    },

    # ================= TRASH (3 deleted emails) =================
    {
        "id": "t41",
        "folder": "trash",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "finance",
        "subject": "Gold Just Hit $2,700+! Mail Your Broken Jewelry Today in Our Free RefPak!",
        "date_list": "Nov 1",
        "snippet": "CASH4GOLD — Gold prices are at ALL-TIME RECORD HIGHS! Turn your old class rings, broken chains & gold coins into fast cash in 24 hours...",
        "messages": [
            {
                "sender_name": "Cash4Gold",
                "sender_email": "offers@cash4gold.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Sun, Nov 1, 2009 at 10:12 AM",
                "age_str": "4 days ago",
                "mailed_by": "cash4gold.com",
                "has_blocked_images": True,
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#222222;background:#ffffff;border:2px solid #c9a227;">
  <tr>
    <td style="padding:10px 14px;background:#ffffff;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img data-blocked-src="__IMG_brand_cash4gold__" width="186" height="37" alt="Cash4Gold.com" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:11px;color:#555555;"><b>As Seen On TV!</b><br>1-800-CASH-4-GOLD</td>
      </tr></table>
    </td>
  </tr>
  <tr><td align="center" style="background:#000000;color:#f5c518;padding:12px 10px;font-family:Impact,'Arial Black',Arial,sans-serif;font-size:26px;letter-spacing:1px;">GOLD HIT $2,700+ AN OUNCE!</td></tr>
  <tr><td align="center" style="background:#f5c518;color:#000000;padding:5px;font-size:13px;font-weight:bold;">Gold prices are at ALL-TIME RECORD HIGHS &mdash; Don't Wait!</td></tr>
  <tr>
    <td style="padding:14px 16px 6px;line-height:17px;">
      Cash4Gold pays <b>TOP DOLLAR</b> for unwanted gold rings, broken chains, class rings, and gold teeth. Request your <b>FREE insured RefPak</b> envelope today &mdash; now processed at our new <b>Phoenix, AZ Western Refinery!</b>
    </td>
  </tr>
  <tr>
    <td style="padding:8px 14px;">
      <table width="100%" cellpadding="0" cellspacing="6" border="0"><tr>
        <td width="33%" align="center" valign="top" style="background:#fdf6dc;border:1px solid #e3c66a;padding:10px 6px;"><div style="font-size:24px;font-weight:bold;color:#c9a227;">1</div><b>Request Your FREE RefPak</b><br><span style="font-size:11px;color:#555555;">Postage-paid &amp; insured up to $100</span></td>
        <td width="33%" align="center" valign="top" style="background:#fdf6dc;border:1px solid #e3c66a;padding:10px 6px;"><div style="font-size:24px;font-weight:bold;color:#c9a227;">2</div><b>Mail Us Your Gold</b><br><span style="font-size:11px;color:#555555;">Broken, tangled or out of style &mdash; we take it all!</span></td>
        <td width="33%" align="center" valign="top" style="background:#fdf6dc;border:1px solid #e3c66a;padding:10px 6px;"><div style="font-size:24px;font-weight:bold;color:#c9a227;">3</div><b>Get Paid in 24 Hours</b><br><span style="font-size:11px;color:#555555;">Check mailed within 24 hours of receipt</span></td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td align="center" style="padding:10px 10px 14px;">
      <table cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:#cc0000;border:2px solid #880000;padding:9px 22px;"><a href="#" style="color:#ffffff;font-weight:bold;font-size:16px;text-decoration:none;">ORDER YOUR FREE REFPAK NOW &raquo;</a></td>
      </tr></table>
      <div style="font-size:11px;margin-top:6px;"><a href="#" style="color:#0000cc;">www.cash4gold.com</a></div>
    </td>
  </tr>
  <tr>
    <td style="background:#f3f3f3;border-top:1px solid #dddddd;padding:7px 14px;font-size:9px;color:#777777;line-height:12px;">
      *Payment based on weight, purity and the daily spot price of gold. 100% Satisfaction Guarantee: if you're not happy with our offer, return your check within 10 days and we'll return your items. Cash4Gold, 1 N. Andrews Ave, Fort Lauderdale, FL 33301. To be removed from our mailing list <a href="#" style="color:#777777;">click here</a>.
    </td>
  </tr>
</table>""",
            }
        ],
    },
    {
        "id": "t42",
        "folder": "trash",
        "unread": False,
        "starred": False,
        "labels": ["Promo"],
        "ad_cat": "default",
        "subject": 'Preview Our Early Holiday Deals — 42" 1080p LCD TVs Starting at $699!',
        "date_list": "Oct 30",
        "snippet": "Best Buy Reward Zone — Shop early and save on Sony BRAVIA, Samsung 1080p HDTVs, PlayStation 3 Slim 120GB ($299.99) & GPS units...",
        "messages": [
            {
                "sender_name": "Best Buy",
                "sender_email": "bestbuy@emailinfo.bestbuy.com",
                "to_str": "bmiller79@gmail.com",
                "date_full": "Fri, Oct 30, 2009 at 6:05 AM",
                "age_str": "6 days ago",
                "mailed_by": "emailinfo.bestbuy.com",
                "has_blocked_images": True,
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#333333;background:#ffffff;border:1px solid #cccccc;">
  <tr>
    <td style="background:#003b64;padding:8px 14px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle"><img data-blocked-src="__IMG_brand_bestbuy__" width="72" height="50" alt="Best Buy" style="display:block;border:0;"></td>
        <td align="right" valign="middle" style="font-size:11px;color:#ffffff;"><a href="#" style="color:#ffffff;">BestBuy.com</a> &nbsp;|&nbsp; <a href="#" style="color:#ffffff;">Store Locator</a> &nbsp;|&nbsp; <a href="#" style="color:#ffe000;">Reward Zone</a></td>
      </tr></table>
    </td>
  </tr>
  <tr><td style="background:#ffe000;color:#003b64;padding:8px 14px;font-size:20px;font-weight:bold;">Preview Our Early Holiday Deals</td></tr>
  <tr><td style="padding:10px 14px 2px;line-height:16px;">Shop early and save on HDTVs, gaming, GPS &amp; more. Prices good while supplies last.</td></tr>
  <tr>
    <td style="padding:6px 9px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef2f6;">
        <tr><td width="50%" valign="top" style="padding:5px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #cccccc;"><tr><td style="padding:9px 10px;line-height:15px;height:62px;" valign="top"><b style="font-size:12px;color:#003b64;">PlayStation 3 Slim 120GB System</b><br><span style="font-size:10px;color:#666666;">Model: 98013 &bull; Blu-ray player built in</span></td></tr><tr><td style="padding:0 10px 9px;"><span style="display:inline-block;background:#ffe000;color:#000000;font-weight:bold;font-size:18px;padding:2px 7px;border:1px solid #d4b800;">$299.99</span></td></tr></table></td><td width="50%" valign="top" style="padding:5px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #cccccc;"><tr><td style="padding:9px 10px;line-height:15px;height:62px;" valign="top"><b style="font-size:12px;color:#003b64;">Insignia 42&quot; Class 1080p 60Hz LCD HDTV</b><br><span style="font-size:10px;color:#666666;">Model: NS-42L780A12</span></td></tr><tr><td style="padding:0 10px 9px;"><span style="display:inline-block;background:#ffe000;color:#000000;font-weight:bold;font-size:18px;padding:2px 7px;border:1px solid #d4b800;">$699.99</span></td></tr></table></td></tr>
        <tr><td width="50%" valign="top" style="padding:5px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #cccccc;"><tr><td style="padding:9px 10px;line-height:15px;height:62px;" valign="top"><b style="font-size:12px;color:#003b64;">Garmin n&uuml;vi 255W Widescreen GPS</b><br><span style="font-size:10px;color:#666666;">4.3&quot; touchscreen &bull; Lane assist</span></td></tr><tr><td style="padding:0 10px 9px;"><span style="display:inline-block;background:#ffe000;color:#000000;font-weight:bold;font-size:18px;padding:2px 7px;border:1px solid #d4b800;">$149.99</span></td></tr></table></td><td width="50%" valign="top" style="padding:5px;"><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid #cccccc;"><tr><td style="padding:9px 10px;line-height:15px;height:62px;" valign="top"><b style="font-size:12px;color:#003b64;">Energizer AA Batteries (24-Pack)</b><br><span style="font-size:10px;color:#666666;">Limit 2 per customer</span></td></tr><tr><td style="padding:0 10px 9px;"><span style="display:inline-block;background:#ffe000;color:#000000;font-weight:bold;font-size:18px;padding:2px 7px;border:1px solid #d4b800;">$11.99</span></td></tr></table></td></tr>
      </table>
    </td>
  </tr>
  <tr><td style="padding:8px 14px 12px;font-size:11px;color:#555555;">Valid at Sacramento, Roseville, and Elk Grove Best Buy stores.</td></tr>
  <tr>
    <td style="background:#f0f0f0;border-top:1px solid #cccccc;padding:8px 14px;font-size:9px;color:#777777;line-height:13px;">
      Prices and offers valid 10/30/09 &ndash; 11/7/09 in U.S. stores and on BestBuy.com unless otherwise noted. No rain checks. Quantities limited.<br>
      You received this email because you are a Best Buy Reward Zone member. <a href="#" style="color:#777777;">Unsubscribe</a> | <a href="#" style="color:#777777;">Privacy Policy</a><br>
      BEST BUY, the tag design and REWARD ZONE are trademarks of BBY Solutions, Inc. &copy; 2009 Best Buy. 7601 Penn Ave. S., Richfield, MN 55423.
    </td>
  </tr>
</table>""",
            }
        ],
    },
    {
        "id": "t43",
        "folder": "trash",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Fwd: Fwd: SEND TO 10 PEOPLE IN 5 MIN OR 7 YRS BAD LUCK (NO JOKE!!)",
        "date_list": "Oct 25",
        "snippet": "omg dont break the chain!! if u send this to 10 people before 12am your crush will text you tomorrow, if u delete it u will have 7 years of...",
        "messages": [
            {
                "sender_name": "Ashley Rose",
                "sender_email": "ashley_rose_sac@hotmail.com",
                "to_str": "bmiller79@gmail.com, +22 others",
                "date_full": "Sun, Oct 25, 2009 at 11:38 PM",
                "age_str": "11 days ago",
                "mailed_by": "hotmail.com",
                "body": """>>> READ EVERY WORD!! <<<

Tonight at midnight your true love will realize they love you!! Something GOOD will happen to you between 1:00 and 4:00 PM tomorrow — BUT ONLY IF YOU FORWARD THIS TO 10 PEOPLE IN THE NEXT 5 MINUTES!!

If you break the chain you will have 7 YEARS OF TERRIBLE LUCK!! A girl in Stockton ignored this and failed her driving test AND dropped her Razr in the toilet the same day!!

DON'T RISK IT!! FORWARD TO 10 PEOPLE NOW!! <3 <3 <3""",
            }
        ],
    },

    # ================= EXTRA INBOX ITEMS (LinkedIn 2009 + Spooky Chain #2) =================
    {
        "id": "t44",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "LinkedIn: Invitation to connect from Scott Nguyen",
        "date_list": "Oct 18",
        "snippet": "I'd like to add you to my professional network on LinkedIn. - Scott Nguyen, GIS Analyst at Placer County Planning Dept (Auburn, CA)...",
        "messages": [
            {
                "sender_name": "Scott Nguyen (LinkedIn)",
                "sender_email": "invitations@linkedin.com",
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Sun, Oct 18, 2009 at 4:15 PM",
                "age_str": "18 days ago",
                "mailed_by": "bounce.linkedin.com",
                "html_body": """<table width="560" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#000000;background:#ffffff;">
  <tr>
    <td style="padding:6px 10px 6px 0;border-bottom:1px solid #cccccc;"><img src="__IMG_brand_linkedin__" width="108" height="30" alt="LinkedIn" style="display:block;border:0;"></td>
  </tr>
  <tr>
    <td style="padding:14px 0 6px;line-height:17px;">
      <div style="font-size:15px;font-weight:bold;color:#000000;margin-bottom:10px;">Invitation to connect on LinkedIn</div>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0f6fa;border:1px solid #c7dae8;"><tr>
        <td style="padding:12px 14px;line-height:17px;">
          From <a href="#" style="color:#006699;font-weight:bold;">Scott Nguyen</a><br>
          <span style="font-size:11px;color:#666666;">GIS Analyst at Placer County Planning Dept.<br>Auburn, California</span>
          <div style="margin:10px 0 12px;padding-top:10px;border-top:1px dotted #c7dae8;">
            Brian,<br><br>
            Hey Brian, saw you're still finishing up the GIS program at Sac State. We might have a temp parcel-digitizing opening up here in Auburn next month if Placer County gets the state grant. Let's stay in touch.<br><br>
            - Scott
          </div>
          <table cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background:#f5c242;background:linear-gradient(180deg,#ffe680 0%,#f0b828 100%);border:1px solid #b58918;border-radius:3px;padding:4px 16px;"><a href="#" style="color:#000000;font-weight:bold;font-size:12px;text-decoration:none;">Accept invitation from Scott Nguyen</a></td>
            <td style="padding-left:12px;font-size:12px;"><a href="#" style="color:#006699;">View invitation from Scott Nguyen</a></td>
          </tr></table>
        </td>
      </tr></table>
    </td>
  </tr>
  <tr>
    <td style="padding:10px 0;font-size:11px;color:#666666;line-height:15px;">
      <b style="color:#333333;">DID YOU KNOW</b> you can use your LinkedIn profile as your website? Select a vanity URL and then promote this address on your business cards, email signatures, website, etc.<br>
      <a href="#" style="color:#006699;">http://www.linkedin.com/e/ewp/inv-21/</a>
    </td>
  </tr>
  <tr>
    <td style="border-top:1px solid #cccccc;padding:8px 0;font-size:10px;color:#999999;line-height:14px;">
      &copy; 2009, LinkedIn Corporation
    </td>
  </tr>
</table>""",
            }
        ],
    },
    {
        "id": "t45",
        "folder": "inbox",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Fwd: URGENT WARNING!! DO NOT ANSWER CALLS FROM 777-7777 TONIGHT (HIGH FREQUENCY KILLER)",
        "date_list": "Oct 15",
        "snippet": "PASS THIS ON TO EVERYBODY WITH A CELL PHONE!! MY COUSIN'S COWORKER AT SPRINT SAID IF YOUR PHONE RINGS WITH RED NUMBERS 777-7777...",
        "messages": [
            {
                "sender_name": "Aunt Denise",
                "sender_email": "denise.k.fresno@aol.com",
                "to_str": "linda.miller52@sbcglobal.net, bmiller79@gmail.com, +11 others",
                "date_full": "Thu, Oct 15, 2009 at 7:51 PM",
                "age_str": "21 days ago",
                "mailed_by": "aol.com",
                "body": """Brian and Linda please read this just in case, Sherry from church sent it to me this morning. Love Aunt Denise

--- Forwarded Message ---
PASS THIS ON TO EVERYBODY WITH A CELL PHONE RIGHT NOW!!

A FRIEND WHO WORKS AT SPRINT / VERIZON SAID THAT STARTING TONIGHT HACKERS ARE CALLING CELL PHONES IN CALIFORNIA FROM THE NUMBER "777-7777" OR "999-9999" SHOWING IN RED LETTERS ON YOUR SCREEN!!

DO NOT ANSWER IT!! IF YOU PRESS TALK IT SENDS A HIGH FREQUENCY PULSE THROUGH THE EARPIECE THAT CAUSES INSTANT BRAIN HEMORRHAGE AND DESTROYS YOUR SIM CARD!! 17 PEOPLE IN PHOENIX AND BAKERSFIELD ALREADY DIED THIS WEEK AND CNN IS NOT ALLOWED TO REPORT IT BECAUSE OF THE EMERGENCY ACT!!

FORWARD THIS TO AT LEAST 12 PEOPLE YOU CARE ABOUT BEFORE MIDNIGHT SO THEY DONT PICK UP!!

GOD BLESS AMERICA""",
            }
        ],
    },

    # ================= SAVED GOOGLE TALK CHATS (Chats folder — authentic 2009 Gmail!) =================
    {
        "id": "t46",
        "folder": "chats",
        "unread": False,
        "starred": False,
        "labels": [],
        "ad_cat": "default",
        "subject": "Chat with Dave Kowalski",
        "date_list": "Nov 4",
        "snippet": "Dave: turn on CNN right now   me: im in amador lab why   Dave: something went off near memphis, looks like another nuke...",
        "messages": [
            {
                "sender_name": "Dave Kowalski",
                "sender_email": "dkowalski81@yahoo.com",
                "is_chat": True,
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Wed, Nov 4, 2009 at 2:04 PM",
                "age_str": "1 day ago",
                "body": """2:04 PM  Dave Kowalski: turn on cnn or kcra right now
2:05 PM  me: im in amador computer lab why, whats going on
2:05 PM  Dave Kowalski: something big went off near memphis, millingon navy base or something
2:05 PM  Dave Kowalski: looks like another nuke man
2:06 PM  me: jesus christ. cnn.com wont load here, just timing out
2:06 PM  Dave Kowalski: yeah internet is crawling. guy in our breakroom has it on the little tv. mushroom cloud from 15 miles away
2:07 PM  me: alright prof just told everyone to pack up, im heading back to my place
2:08 PM  Dave Kowalski: stop for gas on the way if the line isnt crazy yet""",
            }
        ],
    },
    {
        "id": "t47",
        "folder": "chats",
        "unread": False,
        "starred": True,
        "labels": ["Family"],
        "ad_cat": "default",
        "subject": "Chat with Ray Miller",
        "date_list": "Feb 17",
        "snippet": "me: Uncle Ray you there??   Ray Miller: Yeah I'm here Brian. Still in shock. Carol is crying in the kitchen...",
        "messages": [
            {
                "sender_name": "Ray Miller",
                "sender_email": "ray.miller.ma@verizon.net",
                "is_chat": True,
                "to_str": "Brian Miller <bmiller79@gmail.com>",
                "date_full": "Tue, Feb 17, 2009 at 10:18 AM",
                "age_str": "8 months ago",
                "body": """10:18 AM  me: Uncle Ray you there??
10:19 AM  Ray Miller: Yeah I'm here Brian. Still in shock. Carol is sitting at the kitchen table watching the local news.
10:19 AM  me: Thank god. Mom couldn't get through on your landline all night.
10:20 AM  Ray Miller: Phones are completely dead for long distance. Somehow Verizon DSL still works though. Tell your mom we're okay.
10:21 AM  me: Are you guys going in to work today?
10:22 AM  Ray Miller: No, the governor closed state offices and my boss called at 6am saying stay home. Did you hear the radio? Some general in Washington just went on TV saying the Constitution is suspended until they catch who did it.
10:23 AM  me: Yeah KCRA just played a clip of Attorney General Calloway saying he got sworn in somewhere out west. Nobody knows what's real right now.
10:24 AM  Ray Miller: Crazy stuff. I'm gonna run out to Shaw's before the snow starts and grab some canned soup and batteries. Talk later kid.""",
            }
        ],
    },
]

