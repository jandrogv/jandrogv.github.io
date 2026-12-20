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

 const to=cases[(i+1)%cases.length]
 const next=$('#next-template').content.firstElementChild.cloneNode(true)
 next.href='#'+to.id
 next.querySelector('strong').prepend(to.querySelector('h1').textContent+' ')
 const nav=item.querySelector('.spreadnav')
 nav.append($('#back-template').content.cloneNode(true))
 const step=document.createElement('span')
 step.textContent=number+' / '+String(cases.length).padStart(2,'0')
 nav.append(step)
 for(const dir of [-1,1]){
  const other=cases[(i+dir+cases.length)%cases.length]
  const a=document.createElement('a')
  a.href='#'+other.id
  a.setAttribute('aria-label',(dir===1?'Next project, ':'Previous project, ')+other.querySelector('h1').textContent)
  a.className=dir===1?'forward':'previous'
  a.innerHTML='<svg class="inkicon" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>'
  nav.append(a)
 }
 next.dataset.to=to.id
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
const topics={atp:'Curious about the player ratings?',water:'Planning a Power BI dashboard?',fraud:'How would you reduce false alerts?',parcelas:'What would you add to the field notebook?'}
const invitation=$('#invitation').textContent
const share=$('#share-case'),shareText=share.querySelector('span'),shareURL=$('#share-url')
let resetShare
share.addEventListener('click',async()=>{
 const id=location.hash.slice(1)
 if(!indexById.has(id))return
 const url='https://jandrogv.github.io/#'+id
 clearTimeout(resetShare)
 try{
  await navigator.clipboard.writeText(url)
  if(location.hash!=='#'+id)return
  shareText.textContent='Link copied'
  resetShare=setTimeout(()=>shareText.textContent='Copy project link',2200)
 }catch{
  if(location.hash!=='#'+id)return
  shareURL.value=url;shareURL.hidden=false;shareURL.focus();shareURL.select()
 }
})
function route(){
 let hash=location.hash.slice(1)
 const study=indexById.has(hash)
 if(study)select(cases.indexOf(indexById.get(hash)),false)
 $('#home').hidden=study
 $('#invitation').textContent=study?(topics[hash]||invitation):invitation
 $('#contact-git').hidden=study
 clearTimeout(resetShare)
 share.hidden=!study;shareURL.hidden=true;shareText.textContent='Copy project link'
 for(let el of all('.case'))el.hidden=el.id!==hash
 document.title=study?indexById.get(hash).querySelector('h1').textContent+' · Alejandro Gil Villar':'Alejandro Gil Villar · Data Scientist'
 if($('dialog').open)$('dialog').close()
 const target=['about','projects','experience','contact'].includes(hash)?$('#'+hash):$('#main')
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


;(()=>{
 const plots=[
 [
  "La Loma",
  "Olives",
  "Picual",
  1.8,
  "Drip",
  "Uneven pressure at the end of the irrigation line.",
  "Check irrigation by zone",
  "Clean the main filter",
  "Measure flow at the end of the line"
 ],
 [
  "El Soto",
  "Oranges",
  "Navelina",
  0.95,
  "Drip",
  "The oranges along the boundary are uniform in size.",
  "Prepare for harvest",
  "Count the boxes",
  "Mark the loading point"
 ],
 [
  "Las Eras",
  "Almonds",
  "Guara",
  1.2,
  "Rainfed",
  "Grass is sprouting near the entrance.",
  "Inspect ground cover",
  "Walk the central rows",
  "Mark the bare patches"
 ],
 [
  "La Acequia",
  "Mandarins",
  "Clemenules",
  1.65,
  "Drip",
  "The north fence has minor damage.",
  "Check the perimeter fence",
  "Check the gate",
  "Tighten the loose mesh"
 ],
 [
  "El Bancal",
  "Grapes",
  "Bobal",
  0.72,
  "Rainfed",
  "The soil is more compact near the path.",
  "Collect soil samples",
  "Label the bags",
  "Record the sampling points"
 ],
 [
  "Los Pinos",
  "Almonds",
  "Marcona",
  2.35,
  "Sprinkler",
  "The low ground is damp after the rain.",
  "Check the drains",
  "Walk the ditch",
  "Clear branches from the waterway"
 ]
]
 const area=all('[data-area]'), markers=all('[data-farm]'), filters=all('.farmbar button')
 const picker=$('#farmchoice'), list=$('#plotlist'), field=$('.fieldpicker')
 let current=0, active=0, typed='', lastKey=0
 const options=()=>Array.from(list.children)
 function closeList(){
   picker.setAttribute('aria-expanded','false')
   picker.removeAttribute('aria-activedescendant')
   list.hidden=true
   typed=''
 }
 function highlight(i){
   active=i
   const option=$('#plot-option-'+i)
   options().forEach(o=>o.classList.toggle('highlight',o===option))
   picker.setAttribute('aria-activedescendant',option.id)
   if(option.offsetTop<list.scrollTop) list.scrollTop=option.offsetTop-5
   else if(option.offsetTop+option.offsetHeight>list.scrollTop+list.clientHeight) list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight+5
 }
 function positionList(){
   if(list.hidden)return
   const r=picker.getBoundingClientRect()
   const below=window.innerHeight-r.bottom-15,above=r.top-15
   const height=options().length*44+14
   const up=below<height&&above>below
   list.style.width=r.width+'px'
   list.style.left=r.left+'px'
   list.style.maxHeight=Math.max(54,up?above:below)+'px'
   list.style.top=(up?r.top-6-list.offsetHeight:r.bottom+6)+'px'
 }
 function openList(){
   list.hidden=false
   picker.setAttribute('aria-expanded','true')
   positionList()
   highlight(current)
 }
 picker.onclick=()=>list.hidden?openList():closeList()
 picker.onkeydown=e=>{
   const key=e.key
   if(key==='Tab'){closeList();return}
   if(e.ctrlKey||e.metaKey)return
   if(key==='Escape'&&!list.hidden){e.preventDefault();closeList();return}
   if(key==='Enter'||key===' '){
     e.preventDefault()
     if(!e.repeat)list.hidden?openList():choose(active)
     return
   }
   const navi=['Home','End','ArrowDown','ArrowUp']
   const letter=key.length===1&&/[a-z0-9]/i.test(key)
   if(!letter&&!navi.includes(key))return
   e.preventDefault()
   if(list.hidden)openList()
   const ids=options().map(o=>Number(o.dataset.index))
   let index=ids.indexOf(active)
   if(letter){
     const now=performance.now()
     typed=(now-lastKey>700?'':typed)+key.toLowerCase()
     lastKey=now
     const matches=i=>plots[i][0].toLowerCase().startsWith(typed)||String(i+1)===typed
     index=ids.findIndex(matches)
     if(index<0){typed=key.toLowerCase();index=ids.findIndex(matches)}
     if(index<0)return
   }else if(key==='Home')index=0
   else if(key==='End')index=ids.length-1
   else index=Math.max(0,Math.min(ids.length-1,index+(key==='ArrowDown'?1:-1)))
   highlight(ids[index])
 }
 list.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()}
 list.onmousemove=e=>{
   const o=e.target.closest('[role=option]')
   if(o&&Number(o.dataset.index)!==active)highlight(Number(o.dataset.index))
 }
 list.onclick=e=>{
   const o=e.target.closest('[role=option]')
   if(o){choose(Number(o.dataset.index));picker.focus({preventScroll:true})}
 }
 document.addEventListener('pointerdown',e=>{if(!list.hidden&&!field.contains(e.target))closeList()})
 document.addEventListener('focusin',e=>{if(!list.hidden&&!field.contains(e.target))closeList()})
 window.addEventListener('resize',positionList)
 window.addEventListener('scroll',positionList,{passive:true})
 window.addEventListener('hashchange',closeList)
 function choose(i){
   closeList()
   current=i
   picker.querySelector('span').textContent=(i+1)+' · '+plots[i][0]
   options().forEach(o=>o.setAttribute('aria-selected',Number(o.dataset.index)===i))

   markers.forEach((b,j)=>{
    b.setAttribute('aria-pressed',j===i)
    area[j].classList.toggle('chosen',j===i)
   })
   const [,crop,variety,ha,water,note,task,done,next]=plots[i]
   const detail=$('#farmdetail')
   const fields=['.crop','.note','strong','.deadline span','li:first-child span:last-child','li:last-child span:last-child']
   const values=[crop+' · '+variety+' · '+ha+' ha · '+water,note,task,'Due '+[20,20,19,20,20,19][i]+' Dec 2026',done,next]
   fields.forEach((s,j)=>{detail.querySelector(s).textContent=values[j]})

 }
 function filter(k){
   filters.forEach((b,j)=>b.setAttribute('aria-pressed',j===k))
   closeList()
   list.replaceChildren()
   let total=0
   plots.forEach(([name,,,ha,water],j)=>{
     const visible=k===0||(water==='Rainfed')===(k===2)
     markers[j].hidden=!visible
     area[j].classList.toggle('muted',!visible)
     if(!visible)return
     total+=ha
     const option=document.createElement('div')
     option.id='plot-option-'+j
     option.setAttribute('role','option')
     option.dataset.index=j
     option.dataset.number=j+1
     option.textContent=name
     list.append(option)
   })
   $('#acreage').textContent=list.childElementCount+' plots · '+Number(total.toFixed(2))+' ha'
   choose(markers[current].hidden?Number(list.firstElementChild.dataset.index):current)
 }
 filters.forEach((b,k)=>b.onclick=()=>filter(k))
 markers.forEach((b,i)=>{b.onclick=area[i].onclick=()=>{if(!b.hidden)choose(i)}})

 filter(0)
})()

group('job',0,n=>all('.jobexample').forEach((el,i)=>{el.hidden=n!==i}))
