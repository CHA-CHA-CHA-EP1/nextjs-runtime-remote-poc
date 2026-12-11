"""รวมทั้งเล่มเป็น HTML ไฟล์เดียว: mdbook build book && python3 make-single-html.py"""
import base64, glob, html, re
from pathlib import Path

root = Path(__file__).parent
out = root / "book/book"
page = (out / "print.html").read_text()
body = page[page.index("<main>") + 6 : page.index("</main>")]

def inline_img(m):
    data = base64.b64encode((out / m.group(1)).read_bytes()).decode()
    return f'src="data:image/png;base64,{data}"'

# mdbook 0.5 ห่อรูปด้วย label/checkbox สำหรับคลิกซูม (ต้องพึ่ง CSS ของ mdbook) เหลือรูปเดียวพอ
body = re.sub(
    r'<label class="checkbox-label"><input[^>]*>(<img[^>]*>)<span class="img-wrapper">.*?</span></label>',
    r"\1", body, flags=re.S)
body = re.sub(r'src="(img/[^"]+\.png)"', inline_img, body)

# แยกเป็นบท: หนึ่งบทต่อหนึ่ง <section> แสดงทีละบท (สลับด้วย hash + ปุ่มก่อนหน้า/ถัดไป)
_chapters = [c for c in re.split(r'(?=<h1 id=")', body) if c.lstrip().startswith('<h1 id=')]
_sections = []
for c in _chapters:
    h1 = re.match(r'\s*<h1 id="([^"]+)"', c).group(1)
    c = re.sub(r'<div style="break-before: page; page-break-before: always;"></div>\s*$', '', c)
    _sections.append(f'<section class="chapter" data-h1="{h1}" hidden>{c}</section>')
body = "\n".join(_sections)

def asset(pattern):
    return Path(glob.glob(str(out / pattern))[0]).read_text()

# สารบัญ: จับคู่หัวข้อใน SUMMARY.md กับ h1 ในเล่มตามลำดับ
ids = iter(re.findall(r'<h1 id="([^"]+)"', body))
nav = []
for line in (root / "book/src/SUMMARY.md").read_text().splitlines():
    link = re.search(r"\[(.+)\]\([\w-]+\.md\)", line)
    if link:
        nav.append(f'<a href="#{next(ids)}">{html.escape(link.group(1))}</a>')
    elif line.startswith("# ") and line != "# สารบัญ":
        nav.append(f"<b>{html.escape(line[2:])}</b>")

css = """
body { margin:0; background:#161923; color:#d5d8e0; font:17px/1.75 -apple-system, "Sukhumvit Set", "Noto Sans Thai", sans-serif; }
nav { position:fixed; top:0; bottom:0; left:0; width:290px; overflow-y:auto; padding:16px; box-sizing:border-box; background:#10121a; font-size:14px; }
nav b { display:block; margin:16px 0 4px; color:#fff; }
nav a { display:block; padding:2px 8px; color:#a9afbf; text-decoration:none; }
nav a:hover { color:#5eead4; }
main { margin-left:max(290px, calc((100vw + 290px - 900px) / 2)); padding:24px 40px 120px; max-width:900px; box-sizing:border-box; }
h1 { margin-top:72px; padding-top:24px; border-top:1px solid #333a4d; line-height:1.35; }
main a { color:#5eead4; }
h1 a, h2 a, h3 a { color:inherit !important; text-decoration:none; }
code { font-family:Menlo, monospace; font-size:.86em; background:#262b3a; padding:1px 5px; border-radius:4px; }
pre { background:#1d1f21; border:1px solid #333a4d; border-radius:8px; padding:14px; overflow-x:auto; line-height:1.55; }
pre code { background:none; padding:0; }
table { border-collapse:collapse; display:block; overflow-x:auto; }
th, td { border:1px solid #333a4d; padding:6px 12px; }
th { background:#222736; }
img { max-width:100%; background:#fff; border-radius:8px; }
blockquote { margin:16px 0; padding:4px 16px; border-left:4px solid #5eead4; background:#1d2230; }
details { background:#1d2230; border-radius:8px; padding:10px 16px; margin:10px 0; }
summary { cursor:pointer; }
[hidden] { display:none !important; }
nav a.active { color:#5eead4; background:#1d2a30; border-left:3px solid #5eead4; padding-left:5px; }
nav b.current { color:#5eead4; }
.chapter > h1:first-child { margin-top:0; padding-top:0; border-top:0; }
.crumb { font-size:13px; color:#8a91a5; margin-bottom:12px; }
.pager { display:flex; justify-content:space-between; gap:12px; margin-top:56px; padding-top:16px; border-top:1px solid #333a4d; }
.pager a { display:block; max-width:48%; padding:10px 14px; border:1px solid #333a4d; border-radius:8px; text-decoration:none; background:#1d2230; }
.pager a:hover { border-color:#5eead4; }
#next { margin-left:auto; text-align:right; }
@media print { [hidden] { display:block !important; } nav, .pager, .crumb { display:none; } main { margin-left:0; } }
@media (max-width:800px) { nav { position:static; width:auto; max-height:40vh; } main { margin-left:0; padding:16px; } }
"""

doc = f"""<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>เข้าใจ Module Federation ตั้งแต่ศูนย์</title>
<style>{asset("tomorrow-night-*.css")}{css}</style>
</head>
<body>
<nav>{"".join(nav)}</nav>
<main><div class="crumb" id="crumb"></div>{body}<div class="pager"><a id="prev" href="#"></a><a id="next" href="#"></a></div></main>
<script>{asset("highlight-*.js")}</script>
<script>document.querySelectorAll("pre code").forEach(el => hljs.highlightBlock(el))</script>
<script>
(function () {{
  var chapters = [].slice.call(document.querySelectorAll("section.chapter"));
  var nav = document.querySelector("nav");
  var links = [].slice.call(nav.querySelectorAll("a"));
  var byId = {{}};
  links.forEach(function (a) {{ byId[a.getAttribute("href").slice(1)] = a; }});
  var crumb = document.getElementById("crumb"), prev = document.getElementById("prev"), next = document.getElementById("next");
  var cur = -1;
  function title(i) {{ return byId[chapters[i].dataset.h1].textContent; }}
  function show() {{
    var id = ""; try {{ id = decodeURIComponent(location.hash.slice(1)); }} catch (e) {{}}
    var el = id ? document.getElementById(id) : null;
    var sec = el ? el.closest("section.chapter") : null;
    var i = sec ? chapters.indexOf(sec) : (cur >= 0 ? cur : 0);
    chapters.forEach(function (s, k) {{ s.hidden = (k !== i); }});
    cur = i;
    links.forEach(function (a) {{ a.classList.remove("active"); }});
    nav.querySelectorAll("b.current").forEach(function (b) {{ b.classList.remove("current"); }});
    var a = byId[chapters[i].dataset.h1];
    a.classList.add("active");
    var part = a.previousElementSibling;
    while (part && part.tagName !== "B") part = part.previousElementSibling;
    if (part) part.classList.add("current");
    var r = a.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    if (r.top < nr.top + 40 || r.bottom > nr.bottom - 40) nav.scrollTop += r.top - nr.top - nr.height / 2;
    crumb.textContent = (part ? part.textContent + " · " : "") + "บทที่ " + (i + 1) + " / " + chapters.length;
    prev.hidden = i === 0;
    next.hidden = i === chapters.length - 1;
    if (i > 0) {{ prev.href = "#" + chapters[i - 1].dataset.h1; prev.textContent = "← " + title(i - 1); }}
    if (i < chapters.length - 1) {{ next.href = "#" + chapters[i + 1].dataset.h1; next.textContent = title(i + 1) + " →"; }}
    document.title = title(i) + " · เข้าใจ Module Federation";
    if (el && sec && el !== sec.firstElementChild) el.scrollIntoView(); else window.scrollTo(0, 0);
  }}
  window.addEventListener("hashchange", show);
  document.addEventListener("keydown", function (e) {{
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    if (e.key === "ArrowRight" && cur < chapters.length - 1) location.hash = chapters[cur + 1].dataset.h1;
    if (e.key === "ArrowLeft" && cur > 0) location.hash = chapters[cur - 1].dataset.h1;
  }});
  show();
}})();
</script>
</body>
</html>
"""
target = root / "module-federation-book.html"
target.write_text(doc)
print(target, f"{target.stat().st_size // 1024} KB", f"chapters={sum(n.startswith('<a') for n in nav)}", f"h1={len(re.findall(r'<h1 id=', body))}")
