"""Authored vertical poem/film pages. Original poem text remains in works.json."""
from pathlib import Path
import hashlib,html,json,re
from poetry_navigation import HEADER
ROOT=Path(__file__).resolve().parents[1]
E=lambda s:html.escape(str(s),quote=True)
def asset(path):
 p=ROOT/path.lstrip('/');return path+'?v='+hashlib.sha256(p.read_bytes()).hexdigest()[:12]
def figure(v,cls=''):
 return '<figure class="studio-image '+cls+'"><img src="'+E(v['src'])+'" width="'+str(v['width'])+'" height="'+str(v['height'])+'" alt="'+E(v['alt'])+'" loading="lazy" decoding="async"><figcaption>'+v['caption']+'</figcaption></figure>'
def tweet(v):
 return '<figure class="studio-post"><figcaption>'+E(v['label'])+'</figcaption><blockquote class="twitter-tweet" data-dnt="true" data-conversation="none"><p lang="en">'+E(v['text'])+'</p><a href="'+E(v['url'])+'">Chloe Starr · '+E(v['date'])+'</a></blockquote></figure>'
def poster_styles(film):
 return '<link rel="stylesheet" href="/assets/poetry/film-poster.css">' if film.get('poster') else ''

def film_poster(film):
 art=film.get('poster')
 if not art:return ''
 title=E(art['title']);src=E(art['image']);alt=E(art['alt'])
 return (f'<figure class="film-poster"><a href="{src}" aria-label="Open the full-size {title} poster">'
         f'<img src="{src}" width="{int(art["width"])}" height="{int(art["height"])}" alt="{alt}" loading="lazy" decoding="async"></a>'
         f'<figcaption>{title} · <a href="{src}">View full poster</a></figcaption></figure>')

def render(r,records):
 f=r['film'];d=r['film_page'];title=d['title'];url='/poetry/'+r['slug']+'/'
 vertical=asset('/assets/poetry/vertical.css');style=asset('/assets/poetry/film-pages.css');js=asset('/assets/poetry/film-pages.js')
 base=asset('/assets/editorial/portals-system.css');composition=asset('/assets/poetry/compositions.css');player=asset('/assets/editorial/portals-system.js')
 if r['slug']=='coffee':
  poem=' '.join('<span class="poem-line">'+E(line)+'</span>'for line in r['presentation']['featured_lines'])
  assert ' '.join(r['presentation']['featured_lines'])==r['text']
  original='<div class="poem-original coffee-poem">'+poem+'</div>'
 else:
  first,rest=r['text'].split('\n',1);assert first==title
  original='<div class="poem-original mirror-poem">'+E(rest)+'</div>'
 hero='<header class="work-opening page-width"><h1>'+E(title)+'<span class="punctuation" aria-hidden="true">.</span></h1><p class="work-byline">Chloe Starr · '+E(d['runtime'])+'</p></header>'
 film='<section class="cinema" id="film" aria-label="'+E(title)+' film"><div class="cinema-width"><figure class="film-stage vertical-stage"><div class="film-frame" style="--frame-ratio:'+E(d['aspect'])+';--frame-width:'+E(d['width_factor'])+'"><button class="youtube-facade" data-youtube-id="'+f['youtube_id']+'" aria-label="Play '+E(title)+'"><img src="'+E(f['preview_image'])+'" width="'+str(d['poster_width'])+'" height="'+str(d['poster_height'])+'" alt="'+E(f['preview_alt'])+'" fetchpriority="high"><span class="large-play" aria-hidden="true">▶</span></button></div><figcaption><a href="https://www.youtube.com/watch?v='+f['youtube_id']+'">Watch on YouTube</a></figcaption></figure></div></section>'
 poem='<section id="poem" class="page-width written-poem" aria-label="Poem by Chloe Starr"><h2>Poem</h2>'+original+film_poster(f)+'<a class="production-link" href="#making-of">About the film</a></section>'
 blocks='<section id="making-of" class="making-of page-width" aria-labelledby="making-title"><div class="section-heading"><p class="section-label">From the studio</p><h2 id="making-title">'+E(d['making_title'])+'</h2></div>'
 for b in d['blocks']:
  if b['type']=='prose':blocks+='<div class="studio-copy">'+(''if not b.get('title')else'<h3>'+E(b['title'])+'</h3>')+''.join('<p>'+t+'</p>'for t in b['paragraphs'])+'</div>'
  elif b['type']=='image':blocks+=figure(b)
  elif b['type']=='pair':blocks+='<div class="portrait-pair">'+''.join(figure(v)for v in b['images'])+'</div>'
  elif b['type']=='sequence':
   blocks+='<div class="action-sequence">'+''.join('<figure><div class="action-frame"><img src="'+E(b['src'])+'" width="'+str(b['width'])+'" height="'+str(b['height'])+'" alt="'+E(v['alt'])+'" style="--panel:'+str(i)+'" loading="lazy"></div><figcaption><span>'+str(i+1).zfill(2)+'</span>'+E(v['title'])+'</figcaption></figure>'for i,v in enumerate(b['items']))+'</div><p class="sequence-credit">'+E(b['caption'])+'</p>'
  elif b['type']=='tweet':blocks+=tweet(b)
 blocks+='<a class="journal-invitation" href="'+E(f['production_url'])+'"><span><small>The full story</small><strong>'+E(d['journal_title'])+'</strong></span><span aria-hidden="true">↗</span></a></section>'
 credits='<section class="work-notes page-width" aria-label="Credits and context"><details><summary>Credits &amp; context</summary><div>'+''.join('<p>'+t+'</p>'for t in d['notes'])+'</div></details></section>'
 others=[p for p in records if p['visibility']in {'featured','public'}];at=next(i for i,p in enumerate(others)if p['id']==r['id']);near=[others[j]for j in [at-1,at+1]if 0<=j<len(others)]
 def label(p):
  text=p['text'].split('\n')[0];return text if len(text)<90 else text[:87]+'…'
 nextwork='<nav class="other-poems page-width" aria-label="Other poems">'+''.join('<a href="/poetry/'+p['slug']+'/"><small>'+('Previous poem'if j==0 else'Next poem')+'</small><span>'+E(label(p))+'</span></a>'for j,p in enumerate(near))+'</nav>'
 description=d['description']
 head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="'+('#83e1d9'if r['slug']=='coffee'else'#f5f5f2')+'"><title>'+E(title)+' | Chloe Starr</title><meta name="description" content="'+E(description)+'"><link rel="canonical" href="https://chloestarr.me'+url+'"><meta property="og:type" content="article"><meta property="og:title" content="'+E(title)+' | Chloe Starr"><meta property="og:description" content="'+E(description)+'"><meta property="og:url" content="https://chloestarr.me'+url+'"><meta property="og:image" content="https://chloestarr.me'+E(f['preview_image'])+'"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="'+E(base)+'"><link rel="stylesheet" href="'+E(composition)+'"><link rel="stylesheet" href="'+E(style)+'"><link rel="stylesheet" href="'+E(vertical)+'">'+poster_styles(f)+'</head>'
 footer='<footer class="site-footer"><a href="/poetry/">All poems</a><a href="/portals/">Portals</a><a href="https://ompom.ai">ompom.ai ↗</a></footer>'
 return head+'<body class="'+E(r['presentation']['tone'])+' poem-film-page '+r['slug']+'"><a class="skip" href="#main">Skip to poem</a>'+HEADER+'<main id="main">'+hero+film+poem+blocks+credits+nextwork+'</main>'+footer+'<script src="'+E(player)+'"></script><script src="'+E(js)+'" defer></script></body></html>'
