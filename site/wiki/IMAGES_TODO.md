## jefferson (DONE 2026-11-07, user-supplied)
- 1941-11-27 roadblock on US 99 south of Yreka (historical photo) — for "1941年运动"
- Siskiyou County Courthouse, Yreka — for "2009年恢复宣言"

## lincoln
- Spokane County Courthouse (château style), winter, 2009-02-20 joint session / crowd — for "2009年临时政府"
- I-90 Snoqualmie Pass or Columbia River checkpoint with Lincoln State Guard, 2009 — optional, for "汉福德与哥伦比亚河"

## sup (DONE 2026-11-08: user photos sup_decl.jpg, sup_bridge.jpg)
- Marquette County Courthouse (1904 sandstone), snowy, 2009-03-27 proclamation — for "建州"
- Mackinac Bridge St. Ignace toll plaza turned checkpoint, spring 2009 — optional

## coulee (DONE 2026-12-31, user-supplied: coulee_umatilla_rock.jpg, coulee_survey_1860.jpg, coulee_aerial_1965.jpg added in Geology alongside the 2008 aerial)
Article `articles/coulee.{en,zh}.md` (Great Cataracts of Columbia / 哥伦比亚大瀑布群), 2026-12-31. Put files in `site/wiki/mb/`, 220 px wide JPEG (~10 KB), then add the line shown and rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Reused from the Place Page gallery (web09_coulee_N): #0 infobox, #32 aerial (covers the "oblique aerial of the four lips" slot, colour 2008 instead of 1960s B/W), #14 plunge pool, #6 August low water, #4 winter ice, #16 powerhouse 1936, #18 turbine hall 1941, #24 tram cabin, #19 coach 1957, #20 postcard 1948. Drawn: mb/coulee_locator.png, mb/coulee_course.png (mkcoulee.py).
Still pending (no matching gallery image):
- `coulee_umatilla_rock.jpg` — Umatilla Rock in summer from the valley floor, water running on both sides. en: in "Geography", directly above the paragraph that begins "Downstream of the pool the coulee floor is divided by Umatilla Rock", line `[[File:coulee_umatilla_rock.jpg|thumb|right|Umatilla Rock from the coulee floor, with the west and east channels, summer]]`. zh: in "地理" above "支流在潭下被[[乌马蒂拉岩]]", `[[File:coulee_umatilla_rock.jpg|thumb|right|从谷底看乌马蒂拉岩及两侧水道（夏季）]]`.
- `coulee_survey_1860.jpg` — 19th-century survey engraving/lithograph of the cataracts (Pacific Railroad Survey reports style, 1853 sketch, published 1860), sepia or B/W. en: in "History > Explorers and surveyors", above the paragraph, `[[File:coulee_survey_1860.jpg|thumb|right|The cataracts in a lithograph from the Pacific Railroad Survey reports, vol. XII (1860)]]`. zh: optional, in "历史" above the 1841 paragraph, `[[File:coulee_survey_1860.jpg|thumb|right|1860年太平洋铁路勘测报告中的瀑布群石版画]]`.
- Optional only: `coulee_aerial_1960s.jpg` — 1960s B/W oblique aerial of the four lips and plunge pools; would replace `coulee_aerial_2008.jpg` in "Geography" if preferred.

## cascadia (2027-01-01, article `articles/cascadia.{en,zh}.md`, branch wiki/cascadia)
Flag — PENDING (user generates in ChatGPT). Until then `md_build('cascadia', L, None, ...)` shows the 2009 MediaWiki missing-file red link `File:Flag of Cascadia (2009).svg` in the infobox, and `flags.js` has no `cascadia` entry (balloon shows no flag). When the image arrives:
1. save the clean full-size PNG as `flags/cascadia.png` (1534×1022, 3:2, like etx/mcs);
2. make `mb/cascadia_200.png` (200×133) from it;
3. add `cascadia: { src: <552×368 JPEG data URI>, w: 552, h: 368, src_zh: '原型：华盛顿州旗的绿色与俄勒冈州旗的深蓝、金色（两州州旗均为公有领域）', src_en: 'Based on the green of the Washington state flag and the navy and gold of the Oregon state flag (both public domain)' }` to `site/flags.js`;
4. in `mkwiki.py` change the cascadia `md_build` flag argument from `None` to `'cascadia_200.png'`; rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Design (as written in the article's "Flag"/"旗帜" section): green field; vertical navy-blue band at the hoist (about 1/3 of the length), edged in gold on the fly side; two gold five-pointed stars one above the other in the band. Must not resemble the Doug flag (no blue-white-green horizontal tricolor, no tree). Reference sketch: `work/cascadia_flag_sketch.png` in the project workspace (not in the repo).

Photos — none yet. Put files in `site/wiki/mb/`, 220 px wide JPEG (~10–15 KB, 2009 compression), then add the line shown (faction pages use `[[Image:…|caption]]`, rendered as a 220 px left thumb) and rebuild.
- `cascadia_olympia_2009.jpg` — Washington State Legislative Building, Olympia, grey March morning, a few Guard Humvees and reporters on the north steps (2009 point-and-shoot look, timestamp 2009/03/16 if any). en: in "History > Vancouver Conference and the Compact", directly above the paragraph that begins "The Joint Council met for the first time on March 16", line `[[Image:cascadia_olympia_2009.jpg|The Legislative Building in Olympia, where the Joint Council first met on March 16, 2009]]`. zh: in "历史 > 2009年2月至3月", directly above the paragraph that begins "3月5日，两州议会两院领袖", line `[[Image:cascadia_olympia_2009.jpg|2009年3月16日联合理事会首次开会的奥林匹亚州议会大厦]]`.
- `cascadia_ration_2009.jpg` — queue of cars at a Tacoma/Seattle gas station, hand-lettered sign "8 GAL LIMIT — RATION CARD REQUIRED", drizzle, spring 2009. en: in "Energy > Fuel", directly above the paragraph that begins "Gasoline has been rationed since March 24", line `[[Image:cascadia_ration_2009.jpg|Queue for rationed gasoline in Tacoma, April 2009]]`. zh: in "能源", directly above the paragraph that begins "普吉特海湾北部有五座炼油厂", line `[[Image:cascadia_ration_2009.jpg|2009年4月塔科马排队购买配给汽油的车辆]]`.
- Optional: `cascadia_wolfcreek_2009.jpg` — I-5 northbound inspection point north of Wolf Creek, Oregon: Oregon State Police cruiser, Guard truck, trucks queued, summer 2009. en only: in "Relations > State of Jefferson", above the paragraph, line `[[Image:cascadia_wolfcreek_2009.jpg|Common inspection point on I-5 north of Wolf Creek, July 2009]]`.

## agg (DONE 2027-01-01, user-supplied via ChatGPT, branch wiki/agg-images)
Flag `flags/agg.png` (1534×1022) + `mb/agg_200.png`; `flags.js` entry `agg` (552×368, source note: 1905 Tennessee flag disc and fly stripe); infobox red link replaced (`md_build('agg', L, 'agg_200.png', ...)`).
Photos (220×165 JPEG): `agg_courthouse_2009.jpg` (en History > Council in Knoxville; zh 历史, above the June 6 paragraph), `agg_checkpoint_2009.jpg` (en Highland Companies; zh 政府), `agg_fontana_2009.jpg` (en Economy only). The flag on the pole in the June 6 courthouse photo is a plain green flag, not the disc flag first seen at Hillsville in July, so it does not contradict the Flag section.

## lds (2027-01-01, article `articles/lds.{en,zh}.md`, branch wiki/lds)
Flag — PENDING (user generates in ChatGPT). Until then `md_build('lds', L, None, ...)` shows the red link `File:Flag of the Wasatch Emergency Welfare Area.svg` in the infobox, and `flags.js` has no `lds` entry. Reference flag (public domain): Commons `File:Flag of Utah (1922–2011).svg` — the state flag as flown in 2009; 1000 px render kept outside the repo at `work/ref/lds_ref_flag.png`. When the image arrives:
1. save the clean full-size PNG as `flags/lds.png` (1534×1022, 3:2);
2. make `mb/lds_200.png` (200×133);
3. add `lds: { src: <552×368 JPEG data URI>, w: 552, h: 368, src_zh: '原型：1922 年犹他州旗（公有领域）的蜂巢与塞戈百合', src_en: 'Based on the beehive and sego lilies of the 1922 flag of Utah (public domain)' }` to `site/flags.js`;
4. in `mkwiki.py` change the lds `md_build` flag argument from `None` to `'lds_200.png'`; rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Design (as in the article's "Flag" section, en only): the "relief flag" — white field, broad dark-blue border all round, centred gold beehive on its brown stand from the state flag, a white sego lily either side; no lettering, no eagle/shield/US flags/dates, no church symbols. Must not resemble Deseret (1851 stripes), Cascadia (hoist band) or agg (disc on green).

Images — none yet. Seven slots of different kinds; put files in `site/wiki/mb/` (photos 220 px wide JPEG ~10–15 KB; scans may be 220 px too, they are thumbnails), add the line shown directly above the named paragraph, rebuild.
- `lds_welfaresquare_2009.jpg` — wire-service press photo (AP look). en: "History > February 2009", above the paragraph that begins "Rail traffic through the", line `[[Image:lds_welfaresquare_2009.jpg|Residents queue at the bishops' storehouse on Welfare Square, Salt Lake City, late February 2009]]`. zh: "历史", above the paragraph that begins "3月初铁路和州际货运相继停顿", line `[[Image:lds_welfaresquare_2009.jpg|2009年2月下旬盐湖城福利广场主教仓库外排队的居民]]`.
- `lds_newspaper_20090310.jpg` — scanned newspaper front page (*Deseret News*, Tue March 10, 2009). en only: "History > Relief Agreement", above the paragraph that begins "The [[Utah State Legislature|Legislature]], in the last hours", line `[[Image:lds_newspaper_20090310.jpg|Front page of the Deseret News, March 10, 2009, the day after the Agreement was signed]]`.
- `lds_reliefcard_2009.jpg` — flatbed scan of a laminated household relief card. en: "Administration > Relief cards", above the paragraph that begins "Every resident who registers", line `[[Image:lds_reliefcard_2009.jpg|A household relief card issued in Salt Lake County, April 2009]]`. zh: "管理", above the paragraph that begins "每户登记后领一张救济卡", line `[[Image:lds_reliefcard_2009.jpg|2009年4月盐湖县发放的家庭救济卡（扫描件）]]`.
- `lds_armband_2009.jpg` — flash snapshot of the volunteer armband on a folding table. en: "Administration", above the paragraph that begins "Church welfare staff and volunteers run the storehouses", line `[[Image:lds_armband_2009.jpg|The volunteer armband introduced in May 2009]]`. zh: "管理", above the paragraph that begins "治安仍由", line `[[Image:lds_armband_2009.jpg|2009年5月起志愿者值勤时佩戴的袖章]]`.
- `lds_schedulea_map_2009.jpg` — scanned printed newspaper map graphic. en: "Territory", above the paragraph that begins "The area has no fixed border", line `[[Image:lds_schedulea_map_2009.jpg|Newspaper map of the places in Schedule A after the amendment of August 28, 2009]]`. zh: "辖区", above the paragraph that begins "协议附表A只列地点", line `[[Image:lds_schedulea_map_2009.jpg|8月28日修正案后附表A所列地点（报纸地图扫描）]]`.
- `lds_tv_parleys_2009.jpg` — local TV news still (4:3 SD). en only: "History > Parleys Canyon", above the paragraph that begins "On July 18 a tanker bound", line `[[Image:lds_tv_parleys_2009.jpg|KUTV news footage from Parleys Summit, July 18, 2009]]`.
- Optional: `lds_notice_2009.jpg` — bilingual English/Spanish notice poster taped inside a window. en only: "Criticism and controversy", above the paragraph that begins "*Salt Lake City Weekly* reported in April", line `[[Image:lds_notice_2009.jpg|Joint Relief Office notice in English and Spanish, West Valley City, May 2009]]`.
