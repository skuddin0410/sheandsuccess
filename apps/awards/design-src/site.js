{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const m=$('.menu'),nav=$('#nav');
const setMenu=o=>{nav.classList.toggle('open',o);m.setAttribute('aria-expanded',o);m.textContent=o?'Close':'Menu'};
m.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
addEventListener('keydown',ev=>{if(ev.key==='Escape')setMenu(false)});
// Slideshow
const sl=$('.sl');
if(sl){const im=$$('.sl-v img',sl),dt=$$('[data-i]',sl),z=$('[data-z]',sl);let i=0,t=null;
const go=n=>{i=(n+im.length)%im.length;im.forEach((x,k)=>{x.classList.toggle('on',k===i);if(k===i||k===(i+1)%im.length)x.loading='eager'});dt.forEach((x,k)=>x.classList.toggle('on',k===i))};
const play=on=>{clearInterval(t);t=on?setInterval(()=>go(i+1),5000):null;z.textContent=on?'Pause slideshow':'Play slideshow'};
$('[data-p]',sl).onclick=()=>{go(i-1);play(false)};$('[data-n]',sl).onclick=()=>{go(i+1);play(false)};dt.forEach((b,k)=>b.onclick=()=>{go(k);play(false)});z.onclick=()=>play(!t);
sl.addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'){go(i-1);play(false)}if(ev.key==='ArrowRight'){go(i+1);play(false)}});
go(0);play(!matchMedia('(prefers-reduced-motion:reduce)').matches)}
// Finalist search
const q=$('#fq');
if(q){const c=$('#fc'),run=()=>{const s=q.value.trim().toLowerCase();let n=0;$$('.fg').forEach(g=>{let k=0;$$('li',g).forEach(l=>{const ok=(!c.value||g.dataset.c===c.value)&&l.dataset.s.includes(s);l.hidden=!ok;k+=ok});g.hidden=!k;n+=k});$('#fs').textContent=n+(n===1?' finalist entry':' finalist entries');$('#fn').hidden=n>0};q.addEventListener('input',run);c.addEventListener('change',run);run()}
// Forms: checked here, not yet connected to an inbox
$$('[data-form]').forEach(f=>f.addEventListener('submit',ev=>{ev.preventDefault();const st=$('.st',f);let bad=null;
$$('input,textarea',f).forEach(x=>{const ok=x.checkValidity()&&!(x.required&&x.type!=='checkbox'&&!x.value.trim());x.classList.toggle('bad',!ok);if(!ok&&!bad)bad=x});
const need=$('[data-need]',f);if(!bad&&need&&!$('input:checked',need))bad=$('input',need);
if(bad){st.textContent='Please complete the required fields.';bad.focus();return}
st.textContent='Preview only: this form is not connected yet, so nothing was sent.'}));
// Cookie settings
const ck=$('#ck'),an=$('#ck-an');
$$('[data-ck]').forEach(b=>b.onclick=()=>{try{an.checked=localStorage.getItem('ss_analytics')==='1'}catch{}ck.showModal()});
$('#ck-no').onclick=()=>ck.close();$('#ck-save').onclick=()=>{try{localStorage.setItem('ss_analytics',an.checked?'1':'0')}catch{}ck.close()};
}
