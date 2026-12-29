(()=>{
const EN=document.documentElement.lang==='en';
const $=s=>document.querySelector(s),q=$('.q'),size=$('#size'),grade=$('#grade'),sort=$('#sort'),ul=$('.grid'),cats=[...document.querySelectorAll('.cats button')];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[ー\-‐‑–−_・/()（）,.]/g,'');
const T=[...ul.children].map((el,i)=>({el,i,c:el.dataset.c,g:el.dataset.g,m:+el.dataset.m,v:+el.dataset.v,t:norm(el.querySelector('b').textContent),p:norm(el.querySelector('i').textContent),k:el.dataset.k.split(' ').map(norm).join(' ')}));
let cat='',last=T.map(x=>x.i).join();
function draw(save=true){
  const w=q.value.split(/[\s\u3000]+/).map(norm).filter(Boolean),hit=[],n={};let all=0;
  for(const x of T){
    let s=0,ok=true;
    for(const a of w){const r=x.t.includes(a)?3:x.p.includes(a)?2:x.k.includes(a)?1:0;if(!r){ok=false;break}s+=r}
    ok=ok&&(!size.value||x.m<=+size.value)&&(!grade.value||grade.value.includes(x.g));
    if(ok){all++;n[x.c]=(n[x.c]||0)+1}
    x.s=s;x.on=ok&&(!cat||x.c===cat);x.el.hidden=!x.on;if(x.on)hit.push(x)
  }
  const by=sort.value;T.sort((a,b)=>by==='s'?a.v-b.v||a.i-b.i:by==='l'?b.v-a.v||a.i-b.i:b.s-a.s||a.i-b.i);
  const od=T.map(x=>x.i).join();if(od!==last){last=od;ul.append(...T.map(x=>x.el))}let e=0;for(const x of T)if(x.on&&e++<16)x.el.querySelector('img').loading='eager';
  for(const b of cats){const c=b.dataset.c;b.setAttribute('aria-pressed',c===cat);b.querySelector('span').textContent=c?n[c]||0:all}
  $('#num').textContent=hit.length+(EN?hit.length===1?' part':' parts':'種');$('#clear').hidden=!(w.length||cat||size.value||grade.value);$('.none').hidden=hit.length>0;
  const u=new URLSearchParams;if(q.value.trim())u.set('q',q.value.trim());if(cat)u.set('c',cat);if(size.value)u.set('size',size.value);if(grade.value)u.set('grade',grade.value);if(by)u.set('sort',by);
  const s=u.toString();if(save){history.replaceState(null,'',s?'?'+s:location.pathname)}try{sessionStorage.setItem(EN?'list_en':'list',s)}catch(e){}
}
function read(){const u=new URLSearchParams(location.search);q.value=u.get('q')||'';const c=u.get('c')||'';cat=cats.some(b=>b.dataset.c===c)?c:'';for(const[e,k]of[[size,'size'],[grade,'grade'],[sort,'sort']]){e.value=u.get(k)||'';if(e.selectedIndex<0)e.value=''}draw(false)}
q.addEventListener('input',()=>draw());for(const e of[size,grade,sort])e.addEventListener('change',()=>draw());
for(const b of cats)b.addEventListener('click',()=>{cat=b.dataset.c;draw();if(ul.getBoundingClientRect().top<0)$('.body').scrollIntoView()});
for(const b of document.querySelectorAll('[data-clear]'))b.addEventListener('click',()=>{q.value='';cat='';size.value=grade.value='';draw();q.focus()});
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});
addEventListener('pageshow',read);read();
})();
