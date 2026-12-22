/* language, numbers and small helpers shared by every page */
window.PS=(()=>{
 const H=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 let lang='en';const subs=[];
 const T=(en,de)=>lang==='de'?de:en,loc=()=>T('en-GB','de-DE');
 const num=(x,d=0)=>(Object.is(x,-0)?0:x).toLocaleString(loc(),{minimumFractionDigits:d,maximumFractionDigits:d});
 const eur=(x,d=2)=>(Math.abs(x)<.5*10**-d?0:x).toLocaleString(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:d,maximumFractionDigits:d});
 const pct=(x,d=0)=>num(x,d)+T('%','\u00a0%');
 /* reads 1.234,5 and 1,234.5 and 17.5 the way a person means them */
 const parse=s=>{
  s=String(s).replace(/[\s\u00a0€%]/g,'').replace(/−/g,'-');if(!/^-?[\d.,]+$/.test(s))return NaN;
  const i=Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));if(i<0)return +s;
  const tail=s.length-i-1,both=s.includes(',')&&s.includes('.'),sep=s[i],many=s.split(sep).length>2;
  const thousands=!both&&(many||(tail===3&&(sep===T(',','.'))));
  return thousands?+s.replace(/[.,]/g,''):+(s.slice(0,i).replace(/[.,]/g,'')+'.'+s.slice(i+1));
 };
 const plain=(x,d)=>num(x,d);
 /* a field for a number: live while typing, tidy when leaving */
 const field=(el,{get,set,min=0,max=1e9,d=0,after})=>{
  const show=()=>{el.value=plain(get(),d);el.removeAttribute('aria-invalid')};
  el.setAttribute('inputmode','decimal');el.autocomplete='off';
  el.addEventListener('input',()=>{const v=parse(el.value);if(!isNaN(v)&&v>=min&&v<=max){el.removeAttribute('aria-invalid');set(v);after()}else el.setAttribute('aria-invalid','true')});
  el.addEventListener('focus',()=>el.select());
  el.addEventListener('blur',()=>{const v=parse(el.value);if(!isNaN(v)){set(Math.min(max,Math.max(min,v)));after()}show()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter')el.blur()});
  show();return show;
 };
 const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 const apply=()=>{
  H.lang=lang;$$('.lang [data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
  $$('a[data-page]').forEach(a=>{a.href=a.dataset.page+'#'+(a.dataset.home!==undefined?home():lang)});
  subs.forEach(f=>f());
 };
 const home=()=>{try{const h=sessionStorage.getItem('ps-home-'+lang);if(h)return h}catch(e){}return lang};
 const set=l=>{lang=l;store('ps-lang2',l);apply()};
 const first=()=>{const h=location.hash.slice(1);return h==='de'||h==='en'?h:store('ps-lang2')==='de'?'de':'en'};
 /* project pages: only the language can come from the link */
 const page=render=>{
  subs.push(render);lang=first();apply();
  $$('.lang [data-l]').forEach(b=>b.addEventListener('click',()=>{set(b.dataset.l);history.replaceState(null,'','#'+lang)}));
  addEventListener('hashchange',()=>{const h=location.hash.slice(1);if((h==='de'||h==='en')&&h!==lang)set(h)});
 };
 const copy=async(text,say,ok,out)=>{
  try{await navigator.clipboard.writeText(text);if(out)out.hidden=true;say.textContent=ok}
  catch(e){if(out){out.value=text;out.hidden=false;out.focus();out.select()}say.textContent=T('Please copy the text below.','Bitte den Text unten kopieren.')}
 };
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 return{H,$,$$,T,num,eur,pct,parse,field,store,copy,calm,page,subs,apply,set,first,get lang(){return lang},set lang(l){lang=l}};
})();
