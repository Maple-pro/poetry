const $=s=>document.querySelector(s),dlg=$('dialog'),q=$('#q'),book=$('#book'),dyn=$('#dyn'),state=$('#status'),grid=$('#grid')
let chosen=[],fav=false,saved=[],page=1,items=[],current,size=20
try{saved=JSON.parse(localStorage.shijuan||'[]')}catch{}
const icon='<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/></svg>'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=s=>s.replace(/[^\p{L}\p{N}]/gu,'').toLowerCase()
const unique=a=>[...new Set(a)]
const paths=i=>books[i].join(' · ')
const featured=['春江花月夜','水调歌头·明月几时有','岳阳楼记','将进酒','赤壁赋','天净沙·秋思','终南别业','兰亭集序','登高','桃花源记','观沧海','短歌行']
data.forEach((x,id)=>{x.id=id;x.key=norm([x.t,x.a,x.d,x.y,x.origin,x.novel?'古典小说':'',x.t==='劳山道士'?'崂山道士':'',x.p,x.notes.flat().join(" "),x.refs.flat().join(" "),x.essay,...x.b.map(paths),x.t==='童趣'?'幼时记趣':'',x.t==='赤壁赋'?'前赤壁赋':''].join(' '))})
const rank=x=>featured.includes(x.t)?featured.indexOf(x.t):x.p?20:30
const filters=[['学段','初中','高中'],['体裁','古诗','词','曲','文言文','古典小说'],['教材',...unique(books.map(b=>b[0]))]]
function options(){
 $('.filters').innerHTML=filters.map(([name,...list],i)=>'<div class="row"><label>'+name+'</label><div class="options">'+['全部',...list].map((v,j)=>'<button class="'+((chosen[i]||'全部')===v?'active':'')+'" onclick="choose('+i+','+j+')">'+v+'</button>').join('')+'</div></div>').join('')
 book.innerHTML='<option value="">全部册次</option>'+unique(books.filter(b=>match(b)).map(b=>b[2])).map(t=>'<option>'+t+'</option>').join('')
}
function match(b){return (!chosen[0]||b[1]===chosen[0])&&(!chosen[2]||b[0]===chosen[2])}
function choose(i,j){chosen[i]=j?filters[i][j]:'';let old=book.value;options();if(i===1)book.value=old;render()}
function reset(f=false){chosen=[];fav=f;q.value=dyn.value=state.value='';options();render()}
function view(list){grid.classList.toggle('list',list);$('#cards').classList.toggle('active',!list);$('#rows').classList.toggle('active',list)}
function save(id){
 let t=data[id].t;saved=saved.includes(t)?saved.filter(k=>k!==t):[...saved,t]
 try{localStorage.shijuan=JSON.stringify(saved)}catch{}
 render(page)
}
function render(n=1){
 let words=q.value.trim().split(/\s+/).map(norm).filter(Boolean)
 items=data.filter(x=>(!fav||saved.includes(x.t))&&(!chosen[1]||chosen[1]===x.y||(chosen[1]==='古典小说'&&x.novel))&&(!dyn.value||dyn.value===x.d)&&x.b.some(i=>match(books[i])&&(!book.value||books[i][2]===book.value))&&words.every(w=>x.key.includes(w))&&(!state.value||(state.selectedIndex===1?x.refs.length:state.selectedIndex===2?x.added:!x.b.some(i=>books[i][0]==='统编版'))))
 let score=x=>words.length?(words.some(w=>norm(x.t)===w)?-100:words.some(w=>norm(x.t).includes(w))?-50:0)+rank(x):rank(x)
 if(book.value==='选修·中华传统文化专题研讨'&&!words.length){
  const order=[500,501,502,503,504,505,506,507,508,509,510,511,512,513,207,470,522,523,209,514,515,516,517,518,519,229,524,520,521]
  items.sort((a,b)=>order.indexOf(a.id+1)-order.indexOf(b.id+1))
 }else items.sort((a,b)=>score(a)-score(b))
 let max=Math.ceil(items.length/18);page=Math.max(1,Math.min(n,max))
 $('#home').className=fav?'':'active';$('#fav').className=fav?'active':''
 $('#heading').textContent=fav?'我的收藏':words.length?'搜索结果':'诗文总览'
 $('#count').textContent='共 '+items.length+' 篇'
 $('#empty').hidden=!!items.length
 grid.innerHTML=items.slice((page-1)*18,page*18).map(x=>{
 let b=x.b.map(i=>books[i]).filter(b=>match(b)&&(!book.value||book.value===b[2]))
 let p=x.p.replace(/\n/g,'');let term=words.find(w=>p.includes(w));if(term){let i=p.indexOf(term);p=(i>5?'…':'')+p.slice(Math.max(i-5,0))}
 else if(words.length&&[...x.refs,...x.notes,['赏析',x.essay]].some(pair=>words.some(w=>pair.join(' ').includes(w)))){
 let pair=[...x.refs,...x.notes,['赏析',x.essay]].find(pair=>words.some(w=>pair.join(' ').includes(w)))
 p=pair.join(' · ');term=words.find(w=>p.includes(w));if(p.indexOf(term)>9)p='…'+p.slice(p.indexOf(term)-6)
 }
 else p=p.match(/^.{1,26}?[。！？]/)?.[0]||p
 let snippet=esc(p.slice(0,65));if(term)snippet=snippet.replace(term,'<mark>'+term+'</mark>')
 return '<article onclick="openWork(data['+x.id+'])"><h3><a href="'+workURL(x)+'" onclick="event.stopPropagation();remember()">'+esc(x.t)+'</a></h3><button class="save '+(saved.includes(x.t)?'saved':'')+'" aria-label="'+(saved.includes(x.t)?'取消收藏':'收藏')+x.t+'" onclick="event.stopPropagation();save('+x.id+')">'+icon+'</button><div class="author">'+[x.d,x.a].filter(Boolean).join(' · ')+'</div><p>'+(snippet||'目录已收录 · 原文待补')+'</p><div class="tags"><span>'+x.y+'</span>'+(x.origin?'<span>《'+esc(x.origin)+'》</span>':'')+unique(b.map(a=>a[1])).map(t=>'<span>'+t+'</span>').join('') +(x.refs.length?'<span class="hasrefs">用典 '+x.refs.length+'</span>':'')+'</div></article>'
 }).join('')
 let links='';if(max>1)for(let i=1;i<=max;i++){if(i===1||i===max||Math.abs(i-page)<=2)links+='<button class="'+(i===page?'active':'')+'" onclick="render('+i+');document.querySelector(\'.bar\').scrollIntoView()">'+i+'</button>';else if(Math.abs(i-page)===3)links+=' … '}
 $('#pages').innerHTML=links
}
function workURL(x){return 'works/'+String(x.id+1).padStart(4,'0')+'.html'}
function remember(){
 try{sessionStorage.setItem('library-position',JSON.stringify({url:new URL('index.html',location.href).href,chosen,fav,page,q:q.value,book:book.value,dyn:dyn.value,state:state.value,scroll:scrollY,list:grid.classList.contains('list')}))}catch{}
}
function openWork(x){remember();location.href=workURL(x)}
function show(html){$('#detail').innerHTML=html;dlg.showModal();dlg.scrollTop=0}
function info(){
 $('#readtools').innerHTML=''
 show('<h2>收录说明</h2><div id="about"><p>已编目 '+data.length+' 篇，每篇附原文或选段、字词注释和赏析。有用典或相关出处的篇目另设专栏，可用“含用典”筛选。“本次补录”列出新收录及之前缺正文的条目，部分只录课题相关段落。按教材选篇整理，包含课内、课外诵读、选修和推荐作品。未将背诵要求作为筛选条件。</p><p>目前为分批整理，尚未覆盖所有地区、版次及修订年份。统编版合并不同年份的目录，人教版（旧）指课标实验教材，人教大纲版参照 2004 年公布的六册目录。苏教版初中和部分选修仅收录部分目录。仅见旧版指本库尚未标注统编出处，不能据此判断删篇。</p><p>同作合并教材出处，正文采用一种通行本或选段，未对各册逐字校勘。阅读页可分别开关注释、用典、赏析，选择会在本机保留。部分古籍按课题编目，古典小说按教材课题收录原著选段或全篇，选段范围可能与教材不同。部分文言小说可同时在“文言文”和“古典小说”中找到。现代作品不在本辑范围内。收藏保存在当前浏览器。</p><h3>目录参考</h3>'+sources.map(([t,u])=>'<a target="_blank" rel="noopener" href="'+u+'">'+t+' ↗</a>').join('')+'</div>')
}
dyn.innerHTML='<option value="">全部朝代</option>'+unique(data.map(x=>x.d)).filter(Boolean).sort((a,b)=>'先秦两汉魏晋南北朝隋唐五代宋元明清近代'.indexOf(a)-'先秦两汉魏晋南北朝隋唐五代宋元明清近代'.indexOf(b)).map(d=>'<option>'+d+'</option>').join('')
q.oninput=book.onchange=dyn.onchange=state.onchange=()=>render()
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()}
view(false);reset()

function restore(){
 if(location.hash==='#novels'){choose(1,filters[1].indexOf('古典小说'));document.querySelector('main').scrollIntoView();return}
 if(location.hash!=='#resume')return
 try{
 const v=JSON.parse(sessionStorage.getItem('library-position'))
 if(!v)return
 chosen=v.chosen;fav=v.fav;options();q.value=v.q;book.value=v.book;dyn.value=v.dyn;state.value=v.state;view(v.list);render(v.page)
 requestAnimationFrame(()=>scrollTo(0,v.scroll))
 }catch{}
}
restore()
addEventListener('pageshow',()=>{try{saved=JSON.parse(localStorage.shijuan||'[]')}catch{}render(page)})
