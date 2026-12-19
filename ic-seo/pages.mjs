// Precise edits to this site's generated HTML. Stop on changed anchors instead of
// replacing entire HTML documents or silently publishing missing author links.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { origin, name, brand, home, profile, languages, person, copy, jsonLd } from './identity.mjs';

export const pages = languages.flatMap(lang => [
  {lang,kind:'home',path:home(lang)},
  {lang,kind:'editorial',path:home(lang)+'editorial/'},
  {lang,kind:'methodology',path:lang==='fr'?'/fr/methodologie/':'/methodology/',id:'methodology'},
  {lang,kind:'errata',path:home(lang)+'errata/'},
  {lang,kind:'profile',path:profile(lang)},
  {lang,kind:'section-index',path:lang==='fr'?'/fr/faux-signaux/':'/false-signals/',id:'false-signals'},
  {lang,kind:'instrument',path:lang==='fr'?'/fr/faux-signaux/le-plafond-85/':'/false-signals/the-85-percent-ceiling/',id:'fs-01'},
  ...copy[lang].stories.map(s => ({lang,kind:'issue',path:home(lang)+s.slug+'/',id:s.id}))
]);
export const locationOf = (dir,path) => {
  const file = join(dir, path, 'index.html');
  if (existsSync(file)) return file;
  const flat = join(dir, path.slice(1,-1)+'.html');
  if (path !== '/' && existsSync(flat)) return flat;
  throw Error('Missing static output for '+path+' in '+dir);
};
export const ensure = (v,s) => { if (!v) throw Error('[ic-seo] '+s); };
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const matchOne = (s,pattern,fn,label) => {
  let count = 0;
  const updated = s.replace(pattern,(...args)=>{ count++; return fn(...args); });
  ensure(count===1, label+' — expected one match, found '+count+'. Review the built markup.');
  return updated;
};
export const ldpattern = () => /(<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script\s*>)/gi;
export const nodes = obj => obj['@graph'] || (Array.isArray(obj) ? obj : [obj]);
const marker = '<!-- ic-author-v1 -->';
const authorCss = '<style data-ic-credit>.ic-credit[rel="author"]{color:inherit;text-decoration:underline;text-decoration-color:#ff9139;text-underline-offset:.22em;text-decoration-thickness:1px}.ic-credit[rel="author"]:hover{color:#ff9139}.ic-credit[rel="author"]:focus-visible{outline:2px solid #ff9139;outline-offset:3px}</style>';
function metadata(input,page) {
  const {kind,path,lang,id} = page;
  const c = copy[lang];
  const homePage = kind === 'home';
  const issue = kind === 'issue';
  const title = homePage ? c.siteTitle : kind === 'editorial' ? c.editorialTitle : null;
  let hits = 0;
  let html = input.replace(ldpattern(),(all,start,data,end) => {
    const doc = JSON.parse(data);
    let changed = false;
    for(const node of nodes(doc)){
      const type = node['@type'];
      if(homePage && type==='WebSite'){
        node.creator=person(lang);
        node.name=brand;
        node.description=c.siteDescription;
        changed=true;
        continue;
      }
      if(!(homePage && type==='CollectionPage' || issue && ['MedicalScholarlyArticle','Article'].includes(type) || kind==='editorial' && type==='WebPage')) continue;
      ensure(node.url===origin+path, path+' unexpected structured page URL');
      ensure(!node.author || node.author.name===name,path+' has a different author');
      if(issue){
        node['@type']='Article';
        // These are the underlying papers. Keep the published citations, dates,
        // copyright information, page IDs, images, and original bylines intact.
        if(id==='001') for(const doi of ['10.4103/HEARTVIEWS.HEARTVIEWS_221_20','10.1016/j.jaccas.2026.107732']){
          ensure(JSON.stringify(node.citation||[]).toLowerCase().includes(doi.toLowerCase()),path+' check the primary source '+doi);
        }
      } else node.name=title;
      node.author=person(lang);
      if(homePage) node.description=c.siteDescription;
      changed=true;
      hits++;
    }
    return changed ? start+jsonLd(doc)+end : all;
  });
  ensure(hits===1,path+' expected a single main structured data record');
  if(title || id==='002'){
    const existing = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    ensure(existing,path+' missing title');
    const pageTitle=title ? escape(title) : existing.includes(brand) ? existing : existing+' — '+brand;
    html=matchOne(html,/<title>[^<]+<\/title>/gi,()=>'<title>'+pageTitle+'</title>',path+' title');
    const updateMeta=(key,value)=>{
      const rx=new RegExp('(<meta\\b[^>]*(?:name|property)=["\\\']'+key+'["\\\'][^>]*?\\bcontent=")[^"]*(")','gi');
      html=matchOne(html,rx,(_,open,close)=>open+value+close,path+' '+key);
    };
    for(const k of ['og:title','twitter:title']) updateMeta(k,pageTitle);
    if(homePage) for(const k of ['description','og:description','twitter:description']) updateMeta(k,escape(c.siteDescription));
  }
  const authorMeta=/<meta\b[^>]*\bname=["']author["']/i.test(html) ? '' : '<meta name="author" content="'+name+'">';
  const wrap = kind==='editorial' ? '<style>@media(max-width:480px){article.policy-card{min-width:0;overflow-wrap:anywhere}.policy-card a[href^="mailto:"]{white-space:normal;overflow-wrap:anywhere}}</style>' : '';
  return matchOne(html,/<\/head>/gi,()=>marker+authorMeta+authorCss+wrap+'</head>',path+' head');
}
export function patch(input,page){
  const {kind,lang,path,id}=page;
  if(kind==='errata'||kind==='profile'||kind==='section-index'||kind==='instrument'||kind==='methodology'||input.includes(marker)) return input;
  const link = '<a class="ic-credit" href="'+profile(lang)+'" rel="author">'+name+'</a>';
  let html = metadata(input,page);
  if(kind==='home'){
    return matchOne(html,/(<span\b[^>]*\bid="home-byline"[^>]*>[^<]*)Mohamed Hamadi([^<]*<\/span>)/gi,
      (_,op,cl)=>op+link+cl,path+' footer byline');
  }
  if(kind==='editorial'){
    return matchOne(html,/(<strong\b[^>]*>)Mohamed Hamadi(<\/strong>)/gi,(_,op,cl)=>op+link+cl,path+' editor');
  }
  html=matchOne(html,/(<span\b[^>]*\bid="signoff-copy"[^>]*>[^<]*)Mohamed Hamadi([^<]*<\/span>)/gi,
    (_,op,cl)=>op+link+cl,path+' story byline');
  if(id==='001' && html.includes('c.signoffCopy')){
    // The existing translation script writes plain text into this span on load.
    // Preserve the real HTML link, including after a later translation refresh.
    const render=`{
    const creditNode = $('signoff-copy');
    const authorLink = creditNode.querySelector('a[rel="author"]');
    const parts = c.signoffCopy.split('Mohamed Hamadi');
    if (authorLink && parts.length === 2) {
      authorLink.href = c.signoffIndexHref + 'mohamed-hamadi/';
      creditNode.replaceChildren(parts[0], authorLink, parts[1]);
    } else {
      creditNode.textContent = c.signoffCopy;
    }
  }`;
    html=matchOne(html,/\$\(['"]signoff-copy['"]\)\.textContent\s*=\s*c\.signoffCopy\s*;/g,()=>render,path+' localized credit');
  }
  if(id==='002' && html.includes('class="static-linear"')){
    html=matchOne(html,/(<\w+\b[^>]*class="static-linear"[^>]*>)/gi,(_,tag)=>tag+'<p>'+(lang==='fr'?'Édition interactive par ':'Interactive edition by ')+link+'</p>',path+' non-script credit');
  }
  return html;
}
export function applyStatic(dir){
  const root=resolve(dir);
  const pending=new Map();
  for(const page of pages){
    const file=locationOf(root,page.path);
    const before=readFileSync(file,'utf8');
    ensure(before.includes('href="'+origin+page.path+'"'),page.path+' production URL missing');
    ensure(!/<meta\b[^>]*\bname="(?:robots|googlebot)"[^>]*\bnoindex\b/i.test(before),page.path+' contains noindex. Preserve preview safeguards and check production settings.');
    const after=patch(before,page);
    if(page.kind==='profile') {
      ensure(after.includes('"@type":"ProfilePage"') && after.includes('"@type":"Person"'),page.path+' profile collision');
    } else if(page.kind==='section-index'||page.kind==='instrument'||page.kind==='methodology') {
      const targetHref = profile(page.lang).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const authorRx = new RegExp(
        `<a\\b[^>]*\\b(?:rel="author"[^>]*\\bhref="${targetHref}"|href="${targetHref}"[^>]*\\brel="author")[^>]*>${name}<\\/a>`
      );
      ensure(authorRx.test(after), page.path+' author missing');
    } else if(page.kind!=='errata') {
      ensure(after.includes('href="'+profile(page.lang)+'" rel="author">'+name+'</a>'),page.path+' author missing');
    }
    if(after!==before) pending.set(file,after);
  }
  // Do all matching in memory first. A changed template must never be published silently.
  for(const [file,body] of pending) writeFileSync(file,body,'utf8');
  return pending.size;
}
