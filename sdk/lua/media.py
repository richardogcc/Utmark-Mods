"""Original short wooden impact and textured hand tools, CC0-1.0. Python standard library only."""
import json,struct,zlib,math,wave,random
from pathlib import Path
ROOT=Path(__file__).parent/'examples'

def effect(path):
    path.parent.mkdir(parents=True,exist_ok=True)
    with wave.open(str(path),'wb') as out:
        out.setparams((1,2,24000,0,'NONE',''))
        rng=random.Random(508)
        for i in range(6000):
            t=i/24000
            click=(rng.random()-.5)*math.exp(-t*190)
            resonance=sum(math.sin(t*math.tau*f)*math.exp(-t*r)*a for f,r,a in [(504,40,.35),(1270,78,.14)])
            out.writeframesraw(struct.pack('<h',round(24000*(click+resonance))))

def texture():
    def chunk(tag,data):
        return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
    image=bytearray()
    for y in range(16):
        image.append(0)
        for x in range(16):
            c=[(137,85,47),(65,126,126),(185,191,185),(193,136,54)][x//4]
            image.extend(v+((x*13+y*3)%11) for v in c)
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',16,16,8,2,0,0,0))+
            chunk(b'IDAT',zlib.compress(image))+chunk(b'IEND',b''))

def tool(path):
    pos,norm,uv=[],[],[]
    def block(x,y,z,w,h,d,c):
        limits=[(a-s/2,a+s/2) for a,s in zip((x,y,z),(w,h,d))]
        for i in range(3):
            for side in range(2):
                for u,v in [(0,0),(1,0),(1,1),(1,1),(0,1),(0,0)]:
                    k=[0,0,0]
                    k[i],k[(i+1)%3],k[(i+2)%3]=side,u if side else 1-u,v
                    pos.append(tuple(limits[j][k[j]] for j in range(3)))
                    norm.append(tuple((2*side-1) if j==i else 0 for j in range(3)))
                    uv.append(((c+.25+.5*u)/4,v*.92))
    block(0,.14,0,.033,.54,.037,0)
    if path.stem == 'cudgel':
        for y, width, colour in [(.23,.054,0),(.28,.067,1),(.33,.079,0),(.38,.09,1),(.43,.079,0)]:
            block(0,y,0,width,.05,width,colour)
            block(0,y+.016,0,width+.004,.009,width+.004,3)
    elif path.stem == 'mallet':
        block(0,.34,0,.09,.11,.21,1)
        for z in (-.11,.11): block(0,.34,z,.086,.102,.016,2)
    else:
        block(0,.35,-.042,.059,.084,.162,1)
        block(0,.338,-.13,.027,.125,.024,2)
    for y in [-.09,.09,.26,.28,.40]:block(0,y,0,.039,.012,.043,3)
    views,acc=[],[]
    buf=bytearray()
    def view(data):
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data)))
        buf.extend(data)
        buf.extend(bytes(-len(buf)%4))
        return len(views)-1
    for a in [pos,norm,uv]:
        length=len(a[0])
        idx=view(b''.join(struct.pack('<'+'f'*length,*v) for v in a))
        acc.append(dict(bufferView=idx,componentType=5126,count=len(a),type='VEC'+str(length),
                        min=list(map(min,zip(*a))),max=list(map(max,zip(*a)))))
    indices=view(struct.pack('<'+'H'*len(pos),*range(len(pos))))
    acc.append(dict(bufferView=indices,componentType=5123,count=len(pos),type='SCALAR'))
    png=view(texture())
    doc=dict(asset=dict(version="2.0"),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=path.stem)],
             meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),material=0,indices=3)])],
             materials=[dict(name='guild',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=.15,roughnessFactor=.72))],
             images=[dict(bufferView=png,mimeType='image/png')],textures=[dict(source=0)],
             accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
    data=json.dumps(doc,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(buf)+len(data),len(data),b'JSON')+
                     data+struct.pack('<I4s',len(buf),b'BIN\0')+buf)

if __name__=='__main__':
    for name in ['custom_object','river_guild']:tool(ROOT/name/'models/adze.glb')
    for item in ['mallet','cudgel']:tool(ROOT/'custom_object'/'models'/f'{item}.glb')
    for name in ['sound_effects','river_guild']:effect(ROOT/name/'sounds/knock.wav')
