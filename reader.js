const $=s=>document.querySelector(s), title=$('h1').textContent
const types=['notes','refs','essay'], buttons=[...document.querySelectorAll('[data-type]')]
function get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let on=get('read-show',types),font=get('read-size',0)
let saved=get('shijuan',[])
function saveLabel(){let yes=saved.includes(title);$('#save').textContent=yes?'★ 已收藏':'☆ 收藏';$('#save').setAttribute('aria-pressed',yes)}
$('#save').onclick=()=>{saved=saved.includes(title)?saved.filter(x=>x!==title):[...saved,title];put('shijuan',saved);saveLabel()}
function sync(){
  types.forEach(t=>document.body.classList.toggle('no-'+t,!on.includes(t)))
  buttons.forEach(b=>b.setAttribute('aria-pressed',on.includes(b.dataset.type)))
  document.querySelectorAll('.poem a').forEach(a=>{a.tabIndex=on.includes('notes')?0:-1;a.title=on.includes('notes')?(a.dataset.tip||a.title):(a.dataset.tip=a.title||a.dataset.tip,'')})
  $('#all').textContent=buttons.some(b=>on.includes(b.dataset.type))?'只看原文':'显示全部'
  document.body.style.setProperty('--size',font?font+'px':'')
}
function change(next){
 let old=document.elementFromPoint(innerWidth/2,Math.min(145,innerHeight*.4))?.closest('p,li,h2')
 let y=old?.getBoundingClientRect().top
 on=next;put('read-show',on);sync()
 if(old&&old.getClientRects().length)scrollBy(0,old.getBoundingClientRect().top-y)
 else if(old)$('#original').scrollIntoView()
}
buttons.forEach(b=>b.onclick=()=>{let t=b.dataset.type;change(on.includes(t)?on.filter(x=>x!==t):[...on,t])})
$('#all').onclick=()=>change(buttons.some(b=>on.includes(b.dataset.type))?[]:types)
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{
 font=Math.max(15,Math.min(32,parseFloat(getComputedStyle($('.poem')).fontSize)+Number(b.dataset.size)));put('read-size',font);sync()
})
sync();saveLabel()
if(location.hash.startsWith('#n')&&!on.includes('notes')){on.push('notes');sync()}
const back=$('#back')
try{
 const s=JSON.parse(sessionStorage.getItem('library-position'))
 if(s&&s.url===new URL('../index.html',location.href).href){back.href=s.url+'#resume'}
}catch{}

document.querySelectorAll('.jumps a').forEach(a=>a.onclick=()=>{
 const key=a.hash.slice(1)
 if(!on.includes(key)){on.push(key);put('read-show',on);sync()}
})
