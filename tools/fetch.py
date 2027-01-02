"""Restore missing Poly Haven inputs. Run python -I tools/fetch.py public [--all]."""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen

TEXTURES = ('asphalt_02', 'concrete_pavers_02', 'concrete_wall_008',
            'sandstone_cracks', 'forrest_ground_01')
EXTRAS = ('red_sandstone_pavement', 'red_sandstone_wall', 'slate_floor_02',
          'aerial_grass_rock')
ROUGH = TEXTURES[:3]
SKY = 'kloofendal_43d_clear_puresky'


def download(url):
    request = Request(url, headers={'User-Agent': 'campus-map-research/1.0'})
    with urlopen(request, timeout=50) as response:
        return response.read()


def save(path, url):
    if path.exists():
        return
    data = download(url)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    print(path)


def restore(public, name, include_extras):
    archive = public.parent / 'assets-src'
    if name == SKY and (archive / 'tex' / (SKY + '.hdr')).exists():
        return
    files = json.loads(download('https://api.polyhaven.com/files/' + name))
    if name == SKY:
        save(archive / 'tex' / (name + '.hdr'), files['hdri']['2k']['hdr']['url'])
    elif name in TEXTURES + EXTRAS:
        for channel, suffix in [('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')]:
            live = name in TEXTURES and (suffix != 'rough' or name in ROUGH)
            if live or (include_extras and channel in files):
                root = public if live else archive
                save(root / 'tex' / f'{name}_{suffix}.jpg', files[channel]['2k']['jpg']['url'])
    else:
        model = files['gltf']['1k']['gltf']
        base = (archive / name).resolve()
        for filename, item in [(name + '.gltf', model), *model['include'].items()]:
            path = (base / filename).resolve()
            if base not in path.parents:
                raise ValueError(f'Invalid asset path {filename}')
            save(path, item['url'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('public', type=Path)
    parser.add_argument('--all', action='store_true', help='Include archived alternatives')
    args = parser.parse_args()
    names = [*TEXTURES, SKY, 'shrub_02']
    if args.all:
        names.extend([*EXTRAS, 'island_tree_02', 'shrub_04', 'grass_medium_02'])
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda n: restore(args.public.resolve(), n, args.all), names))
