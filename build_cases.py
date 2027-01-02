"""Build independently shareable GitHub Pages documents from the portfolio shell."""
from html import escape
import json
import re

SITE = 'https://hanklin9188.github.io/'

def generate_pages(root, cases, check):
    home = (root / 'index.html').read_text(encoding='utf-8-sig')
    def save(path, data):
        dest = root / path
        if check:
            if not dest.is_file() or dest.read_text(encoding='utf-8-sig') != data:
                raise SystemExit(f'Rebuild {path} with python bundle.py')
        else:
            dest.write_bytes(data.encode('utf-8'))
    urls = [SITE]
    for key, project in cases.items():
        path = key + '.html'
        url = SITE + path
        urls.append(url)
        cover = SITE + 'assets/covers/' + key + '.png'
        name = project['title']
        title = name + ' · ' + project['full'] + ' | Yen-Han Lin'
        metric, label, context = project['cover']
        desc = f"{project['pitch']} {metric} {label} {context}."
        meta = {
            'description':desc, 'og:title':title, 'og:type':'article',
            'og:description':desc, 'og:url':url, 'og:image':cover,
            'og:image:width':'1200','og:image:height':'630',
            'og:image:alt': f'{name} · {metric} {label} {context}',
            'twitter:title':title,'twitter:description':desc,'twitter:image':cover
        }
        schema = {'@context':'https://schema.org','@type':'ScholarlyArticle' if key in ('fad','sharing') else 'CreativeWork',
                  'name':title,'url':url,'description':desc,'image':cover,
                  'author':{'@type':'Person','name':'Yen-Han Lin','url':SITE}}
        html = home.replace('<body>',f'<body data-project="{key}">')
        html = html.replace(f'rel="canonical" href="{SITE}"',f'rel="canonical" href="{url}"')
        for prop, value in meta.items():
            pattern = rf'(<meta (?:name|property)="{prop}" content=")[^"]*'
            html, count = re.subn(pattern, lambda m: m[1]+escape(value),html)
            assert count == 1, prop
        html = re.sub(r'<title>.*?</title>',f'<title>{escape(title)}</title>',html,count=1)
        html = re.sub(r'<script type="application/ld\+json">.*?</script>',
                      '<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>',html)
        # Include the full experiment and PDF markup only on its own page.
        if key in ('fad', 'sharing'):
            paper = 'fad' if key == 'fad' else 'clrs'
            html = html.replace('</head>', f'  <link rel="preload" as="image" href="papers/{paper}-preview.webp">\n</head>')
        article = root / 'cases' / (key + '.html')
        body = f'<noscript><h1>{escape(title)}</h1><p>{escape(desc)}</p></noscript>'
        if article.exists():
            body += '<div id="cases" hidden>' + article.read_text(encoding='utf-8-sig') + '</div>'
        html = html[:html.index('<div class="ice" id="home">')] + body + html[html.index('</main>'):]
        html = html.replace('<a class="footer-name" href="#">','<a class="footer-name" href="./">')
        save(path,html)
    entries = ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls)
    save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries+'</urlset>\n')
