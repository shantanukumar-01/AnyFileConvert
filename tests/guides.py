"""Regenerate the public tool guides and offline asset list from catalog.js."""
import json
import re
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parents[1]
host = 'https://shantanukumar-01.github.io/AnyFileConvert/'
catalog = json.loads((root / 'catalog.js').read_text().split('=', 1)[1].split(';\nwindow.icons')[0])
slugs = {key: re.sub('[^a-z0-9]+','-',row['title'].lower()).strip('-')+'.html' for key,row in catalog.items()}
links = ''.join(f'<li><a href="{slugs[k]}">{escape(t["title"])}</a></li>' for k,t in catalog.items())
style = """body{margin:auto;max-width:760px;padding:7vh 6vw;background:radial-gradient(ellipse at right top,#202e54,#080e1c 70%);min-height:100vh;color:#f5faff;font:17px/1.6 system-ui}a{color:#84eede}h1{font-size:clamp(36px,6vw,60px);line-height:1.08;letter-spacing:-.045em}h2{font-size:22px;margin-top:28px}p{color:#c4d2ed}ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));list-style:none;padding:0;gap:12px}.go{display:inline-block;background:#69f1cc;color:#0a1532;font-weight:bold;border-radius:12px;padding:12px 22px;text-decoration:none}footer{margin-top:56px;border-top:1px solid #3b4758;padding-top:16px}"""
def write(name,title,summary,body,schema):
    url=host+name
    (root / name).write_text(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | AnyFileConvert</title>
<meta name="description" content="{escape(summary)}">
<link rel="canonical" href="{url}"><link rel="icon" href="icon192.png">
<meta property="og:title" content="{escape(title)}"><meta property="og:image" content="{host}share.png">
<meta property="og:url" content="{url}"><meta property="og:description" content="{escape(summary)}">
<script type="application/ld+json">{json.dumps(schema)}</script><style>{style}</style></head>
<body><header><a href="index.html">AnyFileConvert</a></header><main>
<h1>{escape(title)}</h1><p>{escape(summary)}</p>{body}</main>
<footer><a href="guides.html">Browse all tools</a> · <a href="index.html">Home</a></footer>
</body></html>
""")
for key,t in catalog.items():
    body=f"""<a class="go" href="index.html?tool={key}">Open {escape(t['title'])} →</a>
<h2>How it works</h2><p>{escape(t['body'])}</p>
<h2>{escape(t['q'])}</h2><p>{escape(t['a'])}</p>
<h2>Where do my files go?</h2><p>Your browser processes them locally. Save your result before closing the tab.</p>"""
    schema={'@context':'https://schema.org','@type':'FAQPage','mainEntity':[
        {'@type':'Question','name':t['q'],'acceptedAnswer':{'@type':'Answer','text':t['a']}},
        {'@type':'Question','name':'Where do my files go?','acceptedAnswer':{'@type':'Answer','text':'Your browser processes them locally. Save your result before closing the tab.'}}]}
    write(slugs[key],t['title'],t['summary'],body,schema)
write('guides.html','File tools and guides','Find a tool, check its limits and start working locally.',f'<ul>{links}</ul>',
      {'@context':'https://schema.org','@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i,'url':host+slug} for i,slug in enumerate(slugs.values(),1)]})
pages=sorted(p.name for p in root.glob('*.html') if p.name!='index.html')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{host}{path}</loc></url>\n' for path in ['']+pages)+'</urlset>\n')
worker=root/'sw.js'
text=worker.read_text()
assets=sorted('./'+p.relative_to(root).as_posix() for p in [*root.glob('*'),*(root/'vendor').rglob('*')] if p.is_file() and p.name!='sw.js' and p.suffix in ('.png','.webmanifest','.css','.html','.js','.json','.bin','.gz','.wasm'))
worker.write_text(text[:text.index('[')]+json.dumps(assets,indent=2)+text[text.index('];')+1:])

