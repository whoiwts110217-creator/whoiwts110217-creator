# builds style.css from the live stylesheet: same rules, new colours and faces. ui.css adds the new layout.
import re,sys; sys.path.insert(0,'/tmp/claude-0/s/354652514005/scratchpad/g')
from recolour import recolour
s=open('/tmp/claude-0/s/354652514005/scratchpad/g/base/style.css').read()
s=recolour(s)
def px(v,k=1.16,lo=14): return max(lo,round(float(v)*k))
def font(m):
    body=m.group(1); fam_t="var(--text)"
    if 'system-ui' in body:
        body=re.sub(r'(\d+(?:\.\d+)?)px',lambda q:str(px(q.group(1)))+'px',body,count=1); body=re.sub(r'system-ui(?:,\s*sans-serif)?',fam_t,body)
    elif 'Georgia' in body:
        q=re.search(r'(\d+)px',body); big=q and int(q.group(1))>=16 and '/1.5' not in body and '/1.6' not in body
        body=re.sub(r"Georgia(?:,'Times New Roman')?,serif",'var(--title)' if big else fam_t,body)
        if big: body='600 '+re.sub(r'^\d00 ','',body.lstrip())
        body=re.sub(r'(\d+)px',lambda q:str(px(q.group(1),1.1))+'px',body,count=1)
    return 'font:'+body
s=re.sub(r'(?<![-\w])font:([^;}]+)',font,s)
s=re.sub(r'font-size:(\d+(?:\.\d+)?)px',lambda m:'font-size:%dpx'%(px(m.group(1)) if float(m.group(1))<21 else float(m.group(1))),s)
s=re.sub(r'letter-spacing:\.(?:0[5-9]|1\d*|2)\d*em','letter-spacing:.03em',s)
s=s.replace("font-family:Georgia,'Times New Roman',serif","font-family:var(--text)").replace('font-weight:normal','font-weight:600').replace('image-rendering:pixelated','image-rendering:auto')
s=s.replace('backdrop-filter:blur(8px)','backdrop-filter:none').replace('text-transform:uppercase','text-transform:none')
open('style.css','w').write('/* Built from the live garden stylesheet: every rule kept, colours and faces renewed. The layout is in ui.css. */\n'+s)
print('style',len(s),len(re.findall('system-ui|Georgia',s)))
