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

body = re.sub(r'src="(img/[^"]+\.png)"', inline_img, body)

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
main { margin-left:290px; padding:24px 40px 120px; max-width:820px; }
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
<main>{body}</main>
<script>{asset("highlight-*.js")}</script>
<script>document.querySelectorAll("pre code").forEach(el => hljs.highlightBlock(el))</script>
</body>
</html>
"""
target = root / "module-federation-book.html"
target.write_text(doc)
print(target, f"{target.stat().st_size // 1024} KB", f"chapters={sum(n.startswith('<a') for n in nav)}", f"h1={len(re.findall(r'<h1 id=', body))}")
