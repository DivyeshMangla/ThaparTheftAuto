# Downloads CC0 assets from Poly Haven. Usage: python -I fetch.py <public dir>
import json,sys,os,urllib.request
from concurrent.futures import ThreadPoolExecutor as T
out=sys.argv[1]
def raw(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'campus-map-research/1.0'}),timeout=50).read()
def g(u):return json.loads(raw(u))
allt=g('https://api.polyhaven.com/assets?t=textures')
print('red stone options:',[k for k in allt if 'red' in k and ('sand' in k or 'stone' in k or 'slate' in k or 'brick' in k)],[k for k in allt if 'sandstone' in k or 'slate' in k])
def tex(i,res='2k'):
    f=g('https://api.polyhaven.com/files/'+i)
    for m,n in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')):
        if m in f:
            p=f'{out}/tex/{i}_{n}.jpg'
            if not os.path.exists(p):open(p,'wb').write(raw(f[m][res]['jpg']['url']))
    return 'tex '+i
def model(i,res='1k'):
    d=g('https://api.polyhaven.com/files/'+i)['gltf'][res]['gltf'];b=f'{out}/../assets-src/{i}'
    for n,x in [(i+'.gltf',d)]+list(d['include'].items()):
        q=os.path.normpath(os.path.join(b,n))
        if not q.startswith(os.path.normpath(b)):raise SystemExit('bad path')
        os.makedirs(os.path.dirname(q),exist_ok=True)
        if not os.path.exists(q):open(q,'wb').write(raw(x['url']))
    return 'model '+i
def hdr(i):
    p=f'{out}/tex/{i}.hdr'
    if not os.path.exists(p):open(p,'wb').write(raw(g('https://api.polyhaven.com/files/'+i)['hdri']['2k']['hdr']['url']))
    return 'hdr '+i
jobs=[(tex,i) for i in('asphalt_02','red_sandstone_pavement','red_sandstone_wall','sandstone_cracks','slate_floor_02','forrest_ground_01','concrete_wall_008','aerial_grass_rock','concrete_pavers_02')]+[(model,i) for i in('island_tree_02','shrub_02','shrub_04','grass_medium_02')]+[(hdr,'kloofendal_43d_clear_puresky')]
def run(j):
    try:return j[0](j[1])
    except Exception as e:return f'FAILED {j[1]} {e!r}'
with T(6) as p:
    for r in p.map(run,jobs):print(r)
