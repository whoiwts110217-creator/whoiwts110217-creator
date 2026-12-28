# turns the old greens into the garden's night-plum glass; keeps golds, creams and jewel colours. import and use recolour(text)
import re,colorsys
def one(h):
    a=h[7:] if len(h)==9 else ''; r,g,b=[int(h[i:i+2],16)/255 for i in (1,3,5)]; H,L,S=colorsys.rgb_to_hls(r,g,b); d=H*360
    if not(62<=d<=215) or S<.06: return h
    if L<.36: H2,L2,S2=266/360, max(.055,L*.78), min(.52,S*1.15+.12)      # panels and buttons
    elif L<.62: H2,L2,S2=262/360, L*.80, S*.62                            # hairlines and fills
    else: H2,L2,S2=(40 if d<100 else 268)/360, min(.95,L*.985), min(.42,S*.8)   # pale words
    r,g,b=colorsys.hls_to_rgb(H2,L2,S2); return '#%02x%02x%02x'%tuple(round(v*255) for v in (r,g,b))+a
def recolour(t):
    t=re.sub(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b',lambda m:one(m.group(0)),t)
    return t
