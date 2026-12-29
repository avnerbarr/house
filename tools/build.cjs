const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),app=path.join(root,'A01');
const deps=require('node:module').createRequire(path.join(app,'render-tools/package.json'));
const read=file=>fs.readFileSync(file,'utf8');
const json=file=>JSON.parse(read(file));
const catalog=json(path.join(root,'designs/index.json'));
const args=process.argv.slice(2),requested=args.includes('--design')?args[args.indexOf('--design')+1]:null;
if(args.includes('--design')&&!catalog.some(d=>d.id===requested))throw Error('Unknown design: '+requested);
const entries=args.includes('--all')?catalog:[catalog.find(d=>d.id===requested||d.flags?.some(f=>args.includes(f)))||catalog.find(d=>d.id==='B')];
const js=deps('esbuild').buildSync({entryPoints:[path.join(app,'src/main.js')],bundle:true,minify:true,write:false,nodePaths:[path.join(app,'render-tools/node_modules')]}).outputFiles[0].text;
const assets={};
for(const name of fs.readdirSync(path.join(root,'assets/textures')).sort())if(name.endsWith('.webp'))assets[name]='data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets/textures',name)).toString('base64');
for(const entry of entries){
 const dir=path.join(root,'designs',entry.directory),config=json(path.join(dir,'design.json')),variants={};
 for(const key of config.variants)variants[key]={data:json(path.join(dir,key,'structure.json')),items:json(path.join(dir,key,'furniture.json'))};
 const environment=config.environmentFile?json(path.join(dir,config.environmentFile)):undefined;
 const payload=JSON.stringify({catalog,config,variants,assets,environment}).replaceAll('<','\\u003c');
 const template=config.viewer.template==='walkthrough'?'templates/walkthrough.html':'index.html';
 const html=read(path.join(app,template)).replace('<body>',`<body data-option="${entry.id}">`)
  .replace(/<link rel="stylesheet".*\n<script id="libraries"[^>]*>[\s\S]*?<\/script>/,()=>'<style>'+read(path.join(app,'styles.css'))+'</style>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>'<script id="house-data" type="application/json">'+payload+'</script>\n<script>'+js.replaceAll('</script','<\\/script')+'</script>');
 fs.writeFileSync(path.join(root,entry.output),html);
 console.log('Built '+entry.output);
}
