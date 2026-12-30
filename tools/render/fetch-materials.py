"""Restore the verified CC0 render textures recorded in the local manifest."""
import concurrent.futures,hashlib,json,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[2]/'assets/render-materials'
manifest=json.loads((root/'manifest.json').read_text())
def fetch(spec):
 target=(root/spec['file']).resolve()
 if not target.is_relative_to(root.resolve()):raise ValueError('Texture path outside library')
 if not spec['url'].startswith('https://dl.polyhaven.org/'):raise ValueError('Unexpected asset host')
 if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest()==spec['sha256']:return
 request=urllib.request.Request(spec['url'],headers={'User-Agent':'OliveCourtHouse/1.0 (architectural visualization)'})
 with urllib.request.urlopen(request,timeout=120) as response:data=response.read()
 if hashlib.sha256(data).hexdigest()!=spec['sha256']:raise ValueError('Texture checksum mismatch: '+spec['file'])
 target.parent.mkdir(parents=True,exist_ok=True);temp=target.with_suffix(target.suffix+'.tmp');temp.write_bytes(data);temp.replace(target)
if __name__=='__main__':
 maps=[entry for material in manifest['materials'].values() for entry in material['maps'].values()]
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(fetch,maps))
 print('Verified',len(maps),'local PBR maps. Powered by Poly Haven.')
