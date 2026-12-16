const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
// Each article is a complete project entry. DOM order controls the gallery and the next links.
const cases=all('article.case')
const indexById=new Map(cases.map(item=>[item.id,item]))
const gallery=$('#cards')
gallery.dataset.count=cases.length
cases.forEach((item,i)=>{
 const number=String(i+1).padStart(2,'0')
 const link=$('#tile-template').content.firstElementChild.cloneNode(true)
 const title=item.querySelector('h1').textContent
 const label=item.querySelector('.caseintro .label')
 link.href='#'+item.id
 link.querySelector('.cover').prepend(item.querySelector('template').content.cloneNode(true))
 link.querySelector('.cover span').textContent=number
 link.querySelector('.category').textContent=label.textContent
 link.querySelector('h3').prepend(title+' ')
 link.querySelector('p').textContent=item.dataset.summary
 link.querySelector('.stack').textContent=item.dataset.stack
 gallery.append(link)
 label.prepend(number+' / ')
 const to=cases[(i+1)%cases.length]
 const next=$('#next-template').content.firstElementChild.cloneNode(true)
 next.href='#'+to.id
 next.querySelector('strong').prepend(to.querySelector('h1').textContent+' ')
 item.prepend($('#back-template').content.cloneNode(true))
 if(cases.length>1)item.append(next)
})

function menu(open){
 $('#links').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#links').classList.contains('open')){menu(false);$('#menu').focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('nav')||e.target.closest('nav a'))menu(false)})
// A skip link should move focus without replacing the current case URL.
$('.skip').addEventListener('click',event=>{
 event.preventDefault()
 $('#main').focus({preventScroll:true})
 $('#main').scrollIntoView()
})
document.addEventListener('focusin',event=>{
 if(!event.target.closest('nav')&&$('#links').classList.contains('open'))menu(false)
})
function route(){
 let hash=location.hash.slice(1)
 const study=indexById.has(hash)
 if(study)select(cases.indexOf(indexById.get(hash)),false)
 $('#home').hidden=study
 for(let el of all('.case'))el.hidden=el.id!==hash
 document.title=study?indexById.get(hash).querySelector('h1').textContent+' · Alejandro Gil Villar':'Alejandro Gil Villar · Data Scientist'
 if($('dialog').open)$('dialog').close()
 const target=['about','projects'].includes(hash)?$('#'+hash):$('#main')
 if(location.hash){target.tabIndex=-1;target.focus({preventScroll:true})}
 if(target.id==='main')window.scrollTo(0,0)
 else target.scrollIntoView()
}
window.onhashchange=route
all('a[href^="#"]:not(.skip)').forEach(a=>a.addEventListener('click',()=>{if(a.hash&&a.hash===location.hash)route()}))
const tiles=all('.tile'), count=tiles.length
const projectTitles=cases.map(item=>item.querySelector('h1').textContent)
const rail=$('.rail'),layout=$('#layout')
const less=matchMedia('(prefers-reduced-motion: reduce)')
let selected=0,isList=false,dragStart=null,blockClick=0
const dots=tiles.map((el,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label','Show '+projectTitles[i])
 b.title=projectTitles[i]
 b.onclick=()=>select(i)
 $('#dots-nav').append(b)
 return b
})
function select(n,animate=true){
 selected=(n+count)%count
 const motion=animate&&!less.matches&&!isList
 const focused=gallery.contains(document.activeElement)
 tiles.forEach((el,i)=>{
  const was=Number(el.dataset.place)
  const offset=(i-selected+count)%count
  const place=isList?0:offset===0?0:offset===1?1:offset===count-1?-1:2
  const title=projectTitles[i]
  for(const a of el.getAnimations())a.cancel()
  const previous=motion?getComputedStyle(el).transform:null
  el.dataset.place=place
  el.inert=place===2
  if(place!==0){
   el.removeAttribute('href')
   el.setAttribute('role','button');el.tabIndex=0
   el.setAttribute('aria-label','Center '+title)
  }else{
   el.href='#'+cases[i].id;el.removeAttribute('role');el.removeAttribute('tabindex')
   el.removeAttribute('aria-label')
  }
  dots[i].setAttribute('aria-pressed',selected===i)
  if(!motion||was===place)return
  const after=getComputedStyle(el).transform
  const away=side=>'translateX('+(side*118)+'%) scale(.48)'
  const start={transform:previous,opacity:was===0?1:.72}
  const end={transform:after,opacity:place===0?1:.72}
  let keyframes=[start,end]
  if(place===2)keyframes=[start,{opacity:0,transform:away(was)}]
  else if(was===2)keyframes=[{opacity:0,transform:away(place)},end]
  else if(was*place===-1)keyframes=[start,{opacity:0,transform:away(was),offset:.36},{opacity:0,transform:away(place),offset:.38},end]
  el.animate(keyframes,{duration:520,easing:'cubic-bezier(.22,.74,.21,1)'})
 })
 if(focused)tiles[selected].focus({preventScroll:true})
 $('#counter').textContent=String(selected+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')
 $('#announce').textContent=isList?'All projects':projectTitles[selected]+', '+(selected+1)+' of '+count
}
tiles.forEach((el,i)=>{
 el.addEventListener('click',e=>{
  if(performance.now()<blockClick){e.preventDefault();return}
  if(!isList&&i!==selected){e.preventDefault();select(i)}
 })
 el.addEventListener('keydown',e=>{
  if(!isList&&i!==selected&&['Enter',' '].includes(e.key)){e.preventDefault();select(i)}
 })
})
$('#prev').onclick=()=>select(selected-1)
$('#next').onclick=()=>select(selected+1)
$('#projects').addEventListener('keydown',e=>{
 if(isList||!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
 e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1))
 if($('#dots-nav').contains(document.activeElement))dots[selected].focus({preventScroll:true})
})
gallery.addEventListener('pointerdown',e=>{
 if(!isList&&e.isPrimary&&e.pointerType!=='mouse')dragStart={x:e.clientX,y:e.clientY}
})
gallery.addEventListener('pointercancel',()=>dragStart=null)
gallery.addEventListener('pointerup',e=>{
 if(!dragStart)return
 const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y
 dragStart=null
 if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){
  blockClick=performance.now()+350;select(selected+(dx<0?1:-1))
 }
})
const listIcon=layout.innerHTML
layout.onclick=()=>{
 isList=!isList
 gallery.classList.toggle('list',isList)
 rail.setAttribute('aria-roledescription',isList?'list':'carousel')
 $('#nav-projects').hidden=$('#dots-nav').hidden=isList
 layout.title=isList?'Carousel view':'List view'
 layout.setAttribute('aria-label',layout.title)
 layout.innerHTML=isList?'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="14" rx="2"/><path d="M0 5H2V15H0ZM18 5H20V15H18Z"/></svg>':listIcon
 select(selected,false)
}
select(0,false)
function group(key,initial,paint){
 const buttons=all('[data-'+key+']')
 function choose(n){for(const b of buttons)b.setAttribute('aria-pressed',Number(b.dataset[key])===n);paint(n)}
 for(const b of buttons)b.onclick=()=>choose(Number(b.dataset[key]))
 choose(initial)
}
group('elo',0,n=>{
 const values=n?[1958.1,1923.7]:[2099.2,2218.7]
 const names=['Carlos Alcaraz','Jannik Sinner']
 $('#ratings').innerHTML=values.map((v,i)=>'<div class="row"><span>'+names[i]+'</span><b>'+v.toLocaleString('en-US')+'</b></div><div class="bar"><i style="width:'+v/23+'%"></i></div>').join('')+'<strong>'+names[Number(!n)]+' leads by '+Math.abs(values[0]-values[1]).toFixed(1)+' points '+(n?'on clay.':'overall.')+'</strong>'
})
let topic=0,view=0
function dashboard(){
 let name=['Water_Resources','Population'][topic]+'_Analysis_'+['Graphs','Maps','Table'][view]+'.png'
 let title=['Water supply','Population'][topic]+' · '+['Charts','Maps','Table'][view]
 $('#bi').src='assets/'+name
 $('#bi').alt=title+' in Spain, '+(topic?'2021':'2019')+', all regions selected'
 $('#caption').textContent=title+' · '+(topic?'2021 selection, series from 1975 to 2021.':'2019 selection, series from 2000 to 2020.')+' Power BI screenshot.'
 $('#pictureTitle').textContent=title
}
group('topic',0,n=>{topic=n;dashboard()})
group('view',0,n=>{view=n;dashboard()})
function zoom(full){
 $('#stage').classList.toggle('full',full)
 $('#stage').scrollTo(0,0)
 $('#zoom').textContent=full?'Fit':'Full size'
}
$('#shot').onclick=$('#expand').onclick=()=>{
 const el=$('#stage img')
 el.src=$('#bi').src;el.alt=$('#bi').alt
 $('dialog').showModal();zoom(false)
}
$('#zoom').onclick=$('#stage img').onclick=()=>zoom(!$('#stage').classList.contains('full'))
$('#close').onclick=()=>$('dialog').close()
// Published notebook outputs, zero-based cells 92, 101 and 82. TP, FP, FN, TN.
const counts=[[383,2872,59,53991],[316,2824,126,54039],[22,2939,420,53924]]
let model=0,metric=1
const fmt=n=>n.toLocaleString('en-US')
function explore(){
 const [tp,fp,fn]=counts[model],den=tp+(metric?fp:fn),pct=100*tp/den
 all('.matrix div').forEach((el,i)=>{
 el.querySelector('strong').textContent=fmt(counts[model][i])
 el.classList.toggle('active',i===0||i===(metric?1:2))
 })
 $('#percent').textContent=pct.toFixed(2)+'%'
 $('#fraction').textContent=fmt(tp)+' / '+fmt(den)
 $('#dots').innerHTML=Array.from({length:100},(_,i)=>'<i class="'+(i<Math.round(pct)?'hit':metric?'false':'miss')+'"></i>').join('')
 $('#reading').textContent=metric?'Of '+fmt(den)+' alerts, '+tp+' matched fraud labels. The other '+fmt(fp)+' flagged legitimate transactions.':'Of '+den+' fraud cases, the model caught '+tp+' and missed '+fn+'.'
}
group('model',0,n=>{model=n;explore()})
group('metric',1,n=>{metric=n;explore()})
route()
;(()=>{
 const el=document.querySelector('.profile')
 if(less.matches||!('IntersectionObserver' in window))return
 const appear=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){el.classList.remove('wait');appear.disconnect()}
 },{rootMargin:'0px 0px 40px'})
 el.classList.add('wait')
 el.addEventListener('focusin',()=>el.classList.remove('wait'))
 appear.observe(el)
})()

