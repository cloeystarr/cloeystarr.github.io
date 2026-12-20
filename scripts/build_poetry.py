"""Build public poetry from preserved text, with independent presentation and media state."""
from pathlib import Path
from poetry_navigation import HEADER as NAV
import json,re,html,hashlib,sys
from poetry_film_page import render as render_film_page, film_poster, poster_styles
SELECTED=set(sys.argv[sys.argv.index("--only")+1:]) if "--only" in sys.argv else None
ROOT=Path(__file__).resolve().parents[1]
POETRY_CSS_VERSION=hashlib.sha256((ROOT/'assets/poetry/vertical.css').read_bytes()).hexdigest()[:12]
E=lambda x:html.escape(str(x),quote=True)
s=(ROOT/'script.js').read_text()
original=json.loads(s.split('originalPoetry.poems = ',1)[1].split(';',1)[0])
registry=ROOT/'content/poetry/works.json'
if not registry.exists():
 records=[]
 for i,p in enumerate(original):
  slug='coffee'if i==12 else 'where-do-memories-live'if i==3 else f'poem-{i+1:02}'
  records.append({'id':f'poetry-{i+1:02}','slug':slug,'historical_number':p['number'],'text':p['text'],'text_sha256':hashlib.sha256(p['text'].encode()).hexdigest(),'author':'Chloe Starr','source':'script.js: originalPoetry.poems','creation_date':None,'original_publication_date':None,'visibility':'featured'if i in [3,12]else'public','writing_state':'published','film':{'state':'finished','youtube_id':'q_ddqO_WuOE','production_url':'/journal/coffee-photographs-become-a-film/','credits':'Original photography: Katy Shayne. Poem, performance, voice and direction: Chloe Starr.'}if i==12 else {'state':'in_development','production_url':'/journal/i-asked-ai-to-finish-my-film/'}if i==3 else {'state':'not_registered'},'presentation':{'tone':'turquoise'if i==12 else 'midnight'if i in [0,10,11,17,26,31]else'paper','scale':'intimate'if len(p['text'])>500 else 'display'if len(p['text'])<190 else 'reading'}})
 registry.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
records=json.loads(registry.read_text())
assert len({r['id'] for r in records})==len(records) and len({r['slug'] for r in records})==len(records)
for r in records:
 assert r['text_sha256']==hashlib.sha256(r['text'].encode()).hexdigest()
 if 'source_entry_index' in r:assert r['source_text_sha256']==hashlib.sha256(original[r['source_entry_index']]['text'].encode()).hexdigest()
def shell(title,url,body,cls='',styles=''):
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+' | Chloe Starr</title><link rel="canonical" href="https://chloestarr.me'+url+'"><link rel="stylesheet" href="/assets/editorial/portals-system.css"><link rel="stylesheet" href="/assets/poetry/compositions.css"><link rel="stylesheet" href="/assets/poetry/vertical.css?v='+POETRY_CSS_VERSION+'">'+styles+'</head><body class="'+cls+'"><a class="skip" href="#main">Skip to poem</a>'+NAV+body+'<footer class="site-footer"><a href="/poetry/">All poems</a><a href="/portals/">Portals</a><a href="https://ompom.ai">ompom.ai ↗</a></footer><script src="/assets/editorial/portals-system.js"></script></body></html>'
def label(r):
 if r.get('film_page',{}).get('title'):return r['film_page']['title']
 if r['slug']=='coffee':return 'Coffee'
 if r['slug']=='where-do-memories-live':return 'Where do memories live?'
 line=r['text'].split('\n')[0]; words=list(re.finditer(r'\S+',line)); return line[:words[7].end()]+'…'if len(words)>8 else line
links=[]
for i,r in enumerate(records):
 if r['visibility']=='draft':continue
 if SELECTED is not None and r['slug'] not in SELECTED:continue
 if r.get('film_page',{}).get('presentation')=='authored':
  out=ROOT/'poetry'/r['slug']/'index.html'
  assert out.exists(), 'Authored poem page must exist before building the collection'
  continue
 if r['presentation'].get('layout')=='vertical-film':
  out=ROOT/'poetry'/r['slug']/'index.html';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(render_film_page(r,records))
  links.append('<a id="poem-'+str(i)+'" href="/poetry/'+r['slug']+'/"><span>'+E(label(r))+'</span></a>')
  continue
 path='/poetry/'+r['slug']+'/'
 main='<main id="main" class="poetry-work"><p class="poem-identifier">Chloe Starr</p><article aria-label="Poem by Chloe Starr" class="poem-composition '+r['presentation']['scale']+'"><div class="poem-original">'+E(r['text'])+'</div></article>'
 if r['film']['state']=='finished' and re.fullmatch(r'[\w-]{11}',r['film'].get('youtube_id','')):
  main=main.replace('</article>','<figure id="film" class="poem-photograph film-stage"><button class="youtube-facade" data-youtube-id="'+r['film']['youtube_id']+'" aria-label="Play '+E(label(r))+'"><img src="'+E(r['film'].get('preview_image','/assets/poetry-films/coffee-poster.jpg'))+'" alt="'+E(r['film'].get('preview_alt',label(r)))+'"><span aria-hidden="true">▶</span></button><figcaption>'+E(r['film']['credits'])+'</figcaption></figure></article>')
  main+='<section class="poem-context"><a href="'+r['film']['production_url']+'">Photography, performance &amp; production writing</a></section>'

 main+=film_poster(r['film'])
 main+='<details class="poem-provenance"><summary>Context &amp; provenance</summary><p>Poem by Chloe Starr. From the existing poetry collection.</p>'+('<p>Written in 2012. Film edition: 2026.</p>'if r['slug']=='coffee'else'')+'</details>'
 if r['film'].get('production_label'):
  main+='<p class="poem-film"><a href="'+E(r['film']['production_url'])+'">'+E(r['film']['production_label'])+'</a></p>'
 browse=[p for p in records if p['visibility'] in {'featured','public'}]; at=next((j for j,p in enumerate(browse) if p['id']==r['id']),None); near=[browse[j]for j in [at-1,at+1]if 0<=j<len(browse)]if at is not None else []
 main+='<nav class="story-neighbours" aria-label="Other poems">'+''.join('<a href="/poetry/'+p['slug']+'/">'+E(label(p))+'</a>'for p in near)+'</nav></main>'
 out=ROOT/path.strip('/')/'index.html';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(shell(label(r),path,main,r['presentation']['tone'],poster_styles(r['film'])))
 if r['visibility'] in {'featured','public'}:links.append('<a id="poem-'+str(i)+'" href="'+path+'"><span>'+E(label(r))+'</span></a>')
if SELECTED is not None:
 print('Built selected authored poems:', ', '.join(sorted(SELECTED)), '; exact source text checks passed.');sys.exit(0)
featured=min((r for r in records if r['visibility']=='featured' and r.get('film_page')),key=lambda r:r['presentation'].get('feature_priority',100))
f=featured['film'];d=featured['film_page']
feature='<section class="poetry-feature" aria-label="Featured film"><h1><a href="/poetry/'+E(featured['slug'])+'/">'+E(d['title'])+'</a></h1><p>'+E(d['runtime'])+'</p><a class="feature-art" href="/poetry/'+E(featured['slug'])+'/"><img src="'+E(f['preview_image'])+'" width="'+str(d.get('poster_width',1080))+'" height="'+str(d.get('poster_height',1350))+'" style="aspect-ratio:'+E(d.get('aspect','4 / 5'))+'" alt="'+E(f['preview_alt'])+'" fetchpriority="high"><span class="feature-play" aria-hidden="true">▶</span></a></section>'
# Keep all permanent routes and title labels, without display numbers.
links=['<a href="/poetry/'+r['slug']+'/">'+E(label(r))+'</a>' for r in records if r['visibility'] in {'featured','public'} and r['slug']!=featured['slug']]
body='<main id="main" class="poetry-collection" aria-label="Poetry">'+feature+'<nav class="poem-index" aria-label="More poems">'+''.join(links)+'</nav></main>'
p=ROOT/'poetry/index.html';p.parent.mkdir(exist_ok=True);p.write_text(shell('Poetry','/poetry/',body,'poetry-collection-page'))
print('Built',len(records),'poems; exact source text checks passed.')
