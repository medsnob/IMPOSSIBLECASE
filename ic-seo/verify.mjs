// Usage from the project root: node ic-seo/verify.mjs dist
// After a real deployment: node ic-seo/verify.mjs --live
// No credentials, writes, indexing requests or third-party requests.
import { readFileSync } from 'node:fs';
import { join,resolve } from 'node:path';
import { pages, locationOf, nodes, ldpattern, ensure } from './pages.mjs';
import { origin, brand, name, linkedin, profile, home, personId, copy } from './identity.mjs';
const arg=process.argv[2] || 'dist';
const live=arg==='--live';
const dir=resolve(arg);
async function read(path) {
  ensure(path.startsWith('/') && !path.startsWith('//') && !path.includes('..') && new URL(path,origin).origin===origin, 'Unexpected path '+path);
  if(!live) return readFileSync(path.endsWith('/') ? locationOf(dir,path) : join(dir,path),'utf8');
  const res=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)});
  ensure(res.status===200, path+' HTTP '+res.status);
  ensure(!/noindex/i.test(res.headers.get('x-robots-tag')||''),path+' X-Robots-Tag noindex');
  return await res.text();
}
const locs=xml=>[...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1]);
const robots=await read('/robots.txt');
ensure(robots.includes(origin+'/sitemap-index.xml'),'Check the sitemap reference in robots.txt');
ensure(!/^disallow:\s*\/\s*$/im.test(robots),'Check robots.txt for blanket disallow rules');
const index=await read('/sitemap-index.xml');
const list=[];
for(const url of locs(index)){
  ensure(url.startsWith(origin+'/') && /^\/sitemap[-\w]*\.xml$/.test(new URL(url).pathname),'Inspect sitemap '+url);
  list.push(...locs(await read(new URL(url).pathname)));
}
const titles=new Set();
const only=(arr,msg)=>{ensure(arr.length===1,msg+' (found '+arr.length+')');return arr[0]};
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)=["']([^"']*)["']/g)].map(m=>[m[1],m[2]]));
for(const page of pages){
  const {lang,path,kind,id}=page;
  const html=await read(path);
  const head=html.split(/<\/head>/i)[0];
  const canonical=origin+path;
  only(list.filter(url=>url===canonical),path+' sitemap entries');
  const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0]));
  const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));
  const meta=k=>only(metas.filter(m=>m.property===k||m.name===k),path+' '+k).content;
  const title=only([...head.matchAll(/<title>([^<]*)<\/title>/gi)],path+' title')[1];
  ensure(title && !titles.has(title),path+' empty or duplicate title');
  titles.add(title);
  ensure(meta('description')?.length && meta('og:url')===canonical,path+' description or share URL');
  ensure(!metas.some(m=>/^(googlebot|robots)$/i.test(m.name||'') && /noindex/i.test(m.content||'')),path+' noindex');
  ensure(attrs(head.match(/<html\b[^>]+>/i)[0]).lang===lang,path+' lang');
  ensure(only(links.filter(l=>l.rel==='canonical'),path+' canonical').href===canonical,path+' canonical URL');
  for(const loc of ['en','fr','x-default']){
    const target=pages.find(p=>p.lang===(loc==='fr'?'fr':'en') && p.kind===kind && p.id===id);
    const a=only(links.filter(l=>l.rel==='alternate'&&l.hreflang===loc),path+' '+loc);
    ensure(a.href===origin+target.path,path+' alternate '+loc);
  }
  const graph=[...html.matchAll(ldpattern())].flatMap(m=>nodes(JSON.parse(m[2])));
  const get=k=>only(graph.filter(g=>g['@type']===k),path+' '+k);
  const person=p=>ensure(p?.['@type']==='Person' && p['@id']===personId && p.name===name &&
     p.url===origin+profile(lang) && p.sameAs?.includes(linkedin),path+' wrong author identity');
  const anchors=[...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
    .map(m=>({...attrs(m[1]),text:m[2].replace(/<[^>]*>/g,'').trim()}));
  if(kind==='home'||kind==='profile') ensure(title.includes(name)&&title.includes(brand)&&meta('description').includes(name),path+' identity in search copy');
  if(kind==='profile'){
    const pageNode=get('ProfilePage');
    person(pageNode.mainEntity);
    ensure(pageNode.url===canonical && anchors.some(a=>a.href===linkedin && a.text.includes('LinkedIn')),path+' visible profile details');
    const heading=only([...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)],path+' H1')[1].replace(/<[^>]+>/g,'').trim();
    ensure(heading===name,path+' heading');
    for(const story of copy[lang].stories) ensure(anchors.some(a=>a.href===home(lang)+story.slug+'/'),path+' story '+story.id);
  } else if(kind==='section-index'){
    ensure(anchors.some(a=>a.href===profile(lang) && a.rel==='author' && a.text===name),path+' missing visible byline');
    const entity=get('CollectionPage');
    person(entity.author);
    const entryTarget=pages.find(p=>p.lang===lang && p.kind==='instrument' && p.id==='fs-01');
    ensure(entity.url===canonical && entity.hasPart?.url===origin+entryTarget.path,path+' CollectionPage hasPart');
  } else if(kind==='methodology'){
    ensure(anchors.some(a=>a.href===profile(lang) && a.rel==='author' && a.text===name),path+' missing visible byline');
    const entity=get('WebPage');
    person(entity.author);
    ensure(entity.url===canonical,path+' methodology WebPage URL');
  } else if(kind==='instrument'){
    ensure(anchors.some(a=>a.href===profile(lang) && a.rel==='author' && a.text===name),path+' missing visible byline');
    const entity=get('WebPage');
    person(entity.author);
    ensure(entity.url===canonical && entity.mainEntity?.['@type']==='LearningResource' && entity.mainEntity.url===canonical,path+' LearningResource');
    ensure(Array.isArray(entity.mainEntity.citation) && entity.mainEntity.citation.length===6,path+' LearningResource citations');
  } else if(kind!=='errata'){
    ensure(anchors.some(a=>a.href===profile(lang) && a.text===name),path+' missing visible byline');
    const entity=get(kind==='home'?'CollectionPage':kind==='issue'?'Article':'WebPage');
    person(entity.author);
    if(kind==='home') person(get('WebSite').creator);
    if(kind==='issue'){
      ensure(entity.headline && entity.datePublished && entity.image && entity.citation?.length,path+' issue data');
      if(id==='001') for(const pmc of ['PMC8445133','PMC13198136']) ensure(anchors.some(a=>a.href?.includes(pmc)),path+' paper '+pmc);
    }
  }
  console.log('PASS',path);
}
console.log('Verified '+pages.length+' routes and '+list.length+' sitemap entries on '+(live?origin:dir)+'.');
console.log('These checks do not establish Google indexing, rich results or rank.');
