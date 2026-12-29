export function variantKey(params,variants){
  const key=[params.get('suite')==='1'?'suite':'',params.get('basement')==='mamad'?'mamad':''].filter(Boolean).join('-')||'default';
  return variants.includes(key)?key:'default';
}

export async function loadDesign(){
  const params=new URLSearchParams(location.search);
  const embedded=document.querySelector('#house-data');
  const json=async path=>{
    const response=await fetch(path);
    if(!response.ok)throw Error('Could not load '+path+' ('+response.status+')');
    return response.json();
  };
  let catalog,config,variants,assets,environment;
  if(embedded)({catalog,config,variants,assets,environment}=JSON.parse(embedded.textContent));
  else{
    catalog=await json('../designs/index.json');
    const entry=catalog.find(d=>d.id===(params.get('option')||'A'));
    if(!entry)throw Error('Unknown house design');
    const base='../designs/'+entry.directory+'/';
    config=await json(base+'design.json');
    if(config.viewer.template==='walkthrough')return {redirect:config.output};
    if(config.environmentFile)environment=await json(base+config.environmentFile);
    const key=variantKey(params,config.variants);
    const [data,items]=await Promise.all(['structure','furniture'].map(n=>json(base+key+'/'+n+'.json')));
    variants={[key]:{data,items}};
  }
  const key=variantKey(params,config.variants);
  const {data,items}=variants[key];
  document.body.dataset.option=config.id;
  document.title=config.title;
  if(config.viewer.engine==='walkthrough')return {data,items,config,assets,environment};
  const heading=document.querySelector('header div');
  heading.textContent=config.brand;
  const subtitle=document.createElement('small');subtitle.textContent=config.subtitle;heading.append(subtitle);
  const picker=document.querySelector('#design');
  picker.replaceChildren(...catalog.map(d=>{
    const option=new Option(d.label??'Design '+d.id,d.id);option.title=d.name;option.dataset.file=d.output;return option;
  }));
  picker.value=config.id;
  picker.onchange=()=>{
    const target=embedded?picker.selectedOptions[0].dataset.file:'?option='+picker.value;
    picker.value=config.id;
    if(document.querySelector('#reset-layout:enabled')&&!confirm('Switch designs? Unexported furniture changes will be lost. Cancel to export first.'))return;
    const url=new URL(target,location.href);
    if(params.has('basic'))url.searchParams.set('basic','');
    location.assign(url);
  };
  return {data,items,config,assets,environment};
}
