// Sections shown above the clinical topics. Add new tools here.
const TOOLS = [
  { id: "obs-history-dating", title: "Obstetric History & Dating Tool", url: "Obstetric history and dating tool.html" },
  { id: "quick-obs-tool", title: "Quick Obs Tool", url: "quickobstool.html" },
  { id: "survival-guide", title: "Survival Guide", url: "survivalguide.html" },
];
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const TOPICS = window.TOPICS || [];
const pages = {
  welcome: {title:"Welcome", html:"<h1>Welcome — Obs &amp; Gyne Toolbox</h1><p>Use the left sidebar to open topics. Search filters all sections.</p>"},
  rota: {title:"Rota", html:'<iframe src="rota.html" title="Rota calendar"></iframe>'}
};
TOOLS.forEach(t => pages[t.id] = {title:t.title, html:`<iframe src="${encodeURI(t.url)}" title="${esc(t.title)}"></iframe>`});
TOPICS.forEach(t => {
  const u = t.pdf ? "docs/" + encodeURIComponent(t.pdf) : "";
  pages[t.id] = {title:t.title, body:t.body, html: t.pdf
    ? `<h1>${esc(t.title)}</h1><p><a href="${u}" target="_blank" rel="noopener">Open PDF in a new tab ↗</a></p><iframe src="${u}" title="${esc(t.title)}"></iframe>`
    : "<h1>"+esc(t.title)+"</h1>"+render(t.body)};
});

function render(txt){            // very small text-to-HTML: "# " heading, "- " bullets, blank line = paragraph
  let out="", list=false;
  const close=()=>{if(list){out+="</ul>";list=false}};
  txt.split("\n").forEach(l=>{
    l=l.trimEnd();
    if(/^## /.test(l)){close();out+="<h3>"+esc(l.slice(3))+"</h3>"}
    else if(/^# /.test(l)){close();out+="<h2>"+esc(l.slice(2))+"</h2>"}
    else if(/^[-•*] /.test(l)){if(!list){out+="<ul>";list=true}out+="<li>"+esc(l.slice(2))+"</li>"}
    else if(l===""){close()}
    else{close();out+="<p>"+esc(l)+"</p>"}
  });
  close();return out;
}
const groups = [["Rota",[{id:"rota",title:"Rota"}]]];
if (TOOLS.length) groups.push(["Tools", TOOLS]);
[...new Set(TOPICS.map(t=>t.group))].forEach(g => groups.push([g, TOPICS.filter(t=>t.group===g)]));

const nav=document.getElementById("nav"), q=document.getElementById("q"), main=document.getElementById("main"), side=document.getElementById("side");
function buildNav(filter=""){
  const f=filter.toLowerCase();
  nav.innerHTML=groups.map(([g,items])=>{
    const shown=items.filter(i=>!f||i.title.toLowerCase().includes(f)||(pages[i.id].body||"").toLowerCase().includes(f));
    return shown.length?`<div class="grp">${esc(g)}</div>`+shown.map(i=>`<a href="#${i.id}" data-id="${i.id}">${esc(i.title)}</a>`).join(""):"";
  }).join("")||'<p class="soon">No matches.</p>';
  mark();
}
function mark(){document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.id===location.hash.slice(1)))}
function show(){
  const id=location.hash.slice(1), p=pages[id]||pages.welcome;
  main.innerHTML=p.html+(TOPICS.length||id==="rota"?"":'<p class="soon">No condition files yet. Add .txt files to the content folder and run build.py.</p>');
  document.title=p.title+" · Obs & Gyne Toolbox"; side.classList.remove("open"); mark(); scrollTo(0,0);
}
q.oninput=()=>buildNav(q.value);
document.getElementById("menu").onclick=()=>side.classList.toggle("open");
addEventListener("hashchange",show);
buildNav(); show();

