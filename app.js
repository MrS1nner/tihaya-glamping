'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const paths={
 pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10 M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
 moon:'M21 14A9 9 0 0 1 10 3A9 9 0 1 0 21 14Z',
 date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
 guest:'M14 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M2 21v-1a8 6 0 0 1 16 0v1M17 5q6 3 0 7M19 15q4 2 3 6',
 chev:'M5 9l7 7 7-7',search:'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6'}
const icon=k=>'<svg aria-hidden="true" class="'+(k==='pin'?'location':k)+'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
let sceneRequest=0, wantsNight=false
const portrait=matchMedia('(max-width:760px) and (max-aspect-ratio:9/10)')
const scenes=$('.night-layer'), modeButtons=all('[data-night]')
const nightImages=new Map()
function loadNight(src){
 if(!nightImages.has(src)){
  const img=new Image()
  img.className='scene dark';img.alt=''
  const ready=new Promise((resolve,reject)=>{
   img.onload=()=>resolve(img);img.onerror=reject;img.src=src
  }).then(async image=>{
   if(image.decode)try{await image.decode()}catch{if(!image.naturalWidth)throw Error('Image unavailable')}
   return image
  }).catch(error=>{nightImages.delete(src);throw error})
  nightImages.set(src,ready)
 }
 return nightImages.get(src)
}
async function setScene(night){
 wantsNight=night
 const request=++sceneRequest
 if(night){
  try{
   const image=await loadNight('images/'+(portrait.matches?'night-portrait':'night')+'.webp')
   if(request!==sceneRequest)return
   if(scenes.firstElementChild!==image)scenes.replaceChildren(image)
  }catch{return}
 }
 if(request!==sceneRequest)return
 $('#home').classList.toggle('night',night)
 modeButtons.forEach((button,i)=>{button.classList.toggle('active',!!i===night);button.setAttribute('aria-pressed',String(!!i===night))})
}
modeButtons.forEach((button,i)=>button.onclick=()=>setScene(!!i))
portrait.addEventListener('change',()=>{if(wantsNight)setScene(true)})
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('keyboard-nav')},true)
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keyboard-nav'),true)
const drawer=$('#drawer'),menu=$('#menu')
drawer.prepend($('.logo').cloneNode(true),$('nav').cloneNode(true))
menu.onclick=()=>{drawer.showModal();menu.setAttribute('aria-expanded','true')}
drawer.onclose=()=>menu.setAttribute('aria-expanded','false')
drawer.querySelectorAll('a').forEach(link=>link.onclick=()=>drawer.close())
matchMedia('(min-width:1051px)').onchange=e=>{if(e.matches)drawer.close()}
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&&(e.clientX<d.offsetLeft||e.clientX>d.offsetLeft+d.offsetWidth||e.clientY<d.offsetTop||e.clientY>d.offsetTop+d.offsetHeight))d.close()}})
const money=v=>v.toLocaleString('ru-RU')+'\u00a0₽', pic=i=>'images/'+i+'.webp'
const types=[
 ['Бор',2,8900,'28 м² · Студия с большой кроватью и террасой среди сосен.'],
 ['Берег',4,12900,'44 м² · Спальня, диван в гостиной, камин и вид на озеро.'],
 ['Простор',6,16900,'72 м² · Две спальни, раскладной диван и кухня с большим столом.']]
const homes=[[0,16,17,'У лесной тропы'],[0,15,51,'На краю поляны'],[2,39,16,'Рядом с костровой площадкой'],[2,32,54,'На южном склоне'],[1,63,13,'У тропы к бане'],[1,60,50,'Ближе всех к причалу']].map(([t,x,y,spot],i)=>{let [name,cap,price,desc]=types[t];return {t,x,y,spot,cap,price,desc,name:name+' №'+(i+1)}})
const extras=[['Баня на дровах',4500,'за\u00a02\u00a0часа'],['Каяк',1500,'за лодку на день'],['Завтраки',950,'за завтрак на человека']]
const guests=n=>n+(n===1?' гость':n<5?' гостя':' гостей'), nights=n=>n+((n%100>=11&&n%100<=14)?' ночей':n%10===1?' ночь':[2,3,4].includes(n%10)?' ночи':' ночей')
$('#houses .cards').innerHTML=types.map(([name,cap,price,desc],i)=>`<article><img data-src="${pic(i)}" alt="${name}"><h3>${name}</h3><b>До ${cap} гостей · ${money(price)} / ночь</b><p>${desc}</p><button class="primary">Выбрать на карте</button></article>`).join('')
$('#rest .cards').innerHTML=extras.map(([name,price,unit],i)=>`<article><img data-src="${pic(6+i)}" alt="${name}"><h3>${name}</h3>${money(price)} ${unit}</article>`).join('')
const day=86400000, now=new Date(), today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/day
const fmt=(d,year=false)=>new Date(d*day).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'short',year:year?'numeric':undefined})
let start=today+1,end=today+3,count=2,selected=null,category=null,services=[false,false,false],saved=[]
try{saved=JSON.parse(localStorage.getItem('tihaya-demo-v1')||'[]').filter(r=>r.end>today)}catch{saved=[]}
// Half-open intervals allow check-in on departure day. Repeating demonstration schedule.
const mine=(i,a=start,b=end)=>saved.some(r=>r.i===i&&r.start<b&&r.end>a)
const ownLabel=(i,a=start,b=end)=>saved.some(r=>r.i===i&&r.start===a&&r.end===b)?'Забронировано вами':'Выбранные даты пересекаются с вашей бронью'
function occupied(i,a,b){
 if(mine(i,a,b))return true
 const offset=[6,2,10,15,4,12][i]
 for(let d=a;d<Math.min(a+21,b);d++)if((d-today-offset+21)%21<2)return true
 return false
}
function status(i,a=start,b=end){
 if(mine(i,a,b))return ownLabel(i,a,b)
 if(homes[i].cap<count)return 'Мало мест'
 return occupied(i,a,b)?'Занят':''
}
const freeCount=(a=start,b=end)=>homes.filter((_,i)=>!status(i,a,b)).length
const houseCount=n=>n+(n===1?' дом':n>1&&n<5?' дома':' домов')
function bar(el,top){
 const range=fmt(start)+' — '+fmt(end)
 const free=freeCount()
 el.innerHTML='<button class="field dates" aria-haspopup="dialog">'+icon('date')+'<span><em>Даты проживания</em><strong>'+range+' <span>· '+nights(end-start)+'</span></strong></span>'+icon('chev')+'</button>'+
 '<div class="field people">'+icon('guest')+'<span><em>Гости</em><strong aria-live="polite">'+guests(count)+'</strong></span><div class="steps"><button aria-label="Уменьшить число гостей" '+(count===1?'disabled':'')+'>−</button><button aria-label="Увеличить число гостей" '+(count===6?'disabled':'')+'>+</button></div></div>'+
 '<button class="primary">'+icon('search')+(top?'Найти домик':'Свободно: '+free+' из 6')+'</button>'
 el.querySelector('.dates').onclick=()=>openDates(el)
 el.querySelectorAll('.steps button').forEach((btn,i)=>btn.onclick=()=>{
  const key=btn.matches(':focus-visible')
  count=clamp(count+(i?1:-1),1,6);render()
  if(key)(el.querySelectorAll('.steps button')[i].disabled?el.querySelector('.steps button:enabled'):el.querySelectorAll('.steps button')[i]).focus({preventScroll:true})
 })
 el.querySelector('.primary').onclick=()=>{
  if(top){selected=null;category=null;render();reset();view(true)}
  $(top?'#area':'.tools').scrollIntoView({block:'start'})
 }
}
const cal=$('#calendar'), months=$('#months')
let a,b,month,pickEnd,returnPanel
const monthOf=d=>{let date=new Date(d*day);return date.getUTCFullYear()*12+date.getUTCMonth()}
const first=m=>Date.UTC(Math.floor(m/12),m%12,1)/day
let calendarHome
function openDates(panel){
 returnPanel=panel
 calendarHome=panel===$('#search')?null:selected
 a=start;b=end;pickEnd=false;month=monthOf(start)
 draw();cal.showModal();cal.scrollTop=0
}
function draw(){
 const focused=document.activeElement
 const focusedDay=focused.dataset.d,navIndex=[...months.querySelectorAll('.square')].indexOf(focused)
 const general=calendarHome===null,h=homes[calendarHome]
 const context=general?guests(count):h.name+' · '+guests(count)
 let from=first(month), title=new Date(from*day).toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})
 let html=`<div class="flex"><button aria-label="Предыдущий месяц" class="square" ${month<=monthOf(today)?'disabled':''}>‹</button><b>${title}</b><button class="square" aria-label="Следующий месяц">›</button></div><p>Выберите ${pickEnd?'дату выезда':'дату заезда'} · ${context}</p><div class="week">${'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(w=>'<span>'+w+'</span>').join('')}`
 html+='<span></span>'.repeat((new Date(from*day).getUTCDay()+6)%7)
 for(let d=from;d<first(month+1);d++){
 const busy=d>=today&&(general?freeCount(d,d+1)===0:occupied(calendarHome,d,d+1))
 html+=`<button data-d="${d}" class="${d===a||d===b?'edge':d>a&&d<b?'range':''}" ${d<today?'disabled':''} aria-label="${fmt(d,true)}${busy?', ночь занята':''}" data-busy="${busy}">${d-from+1}</button>`
 }
 const n=b?freeCount(a,b):0
 const legend=general?'Подчёркнуты ночи, когда нет свободных домов для вашей компании.':'Подчёркнуты занятые ночи этого дома.'
 let result='Укажите дату выезда.'
 if(b){
  if(general)result=n?'На весь период доступно: '+houseCount(n)+'.':'На весь период нет свободных домов. Попробуйте другие даты или сократите поездку.'
  else if(mine(calendarHome,a,b))result=ownLabel(calendarHome,a,b)+'. Выберите другие даты.'
  else if(count>h.cap)result='Вместимость — до '+h.cap+' гостей. Измените число гостей или выберите другой дом.'
  else if(occupied(calendarHome,a,b))result='Дом занят. '+(n?'Другие варианты на весь период: '+n+'.':'Измените даты поездки.')
  else result='Дом свободен на весь период.'
 }
 months.innerHTML=html+'</div><p class="calNote">'+legend+'</p><b>'+fmt(a,true)+' — '+(b?fmt(b,true)+' · '+nights(b-a):'…')+'</b><p class="availability" aria-live="polite">'+result+'</p><button class="primary" '+(!b?'disabled':'')+'>Применить даты</button>'
 months.querySelectorAll('.square').forEach((x,i)=>x.onclick=()=>{month+=i?1:-1;draw()})
 months.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{let d=+x.dataset.d;if(pickEnd&&d>a){b=d;pickEnd=false}else{a=d;b=null;pickEnd=true}draw()})
 if(focusedDay)months.querySelector('[data-d="'+focusedDay+'"]')?.focus({preventScroll:true})
 if(navIndex>=0){
  const control=months.querySelectorAll('.square')[navIndex]
  ;(control.disabled?months.querySelector('.square:enabled'):control).focus({preventScroll:true})
 }
 months.querySelector('.primary').onclick=()=>{const panel=returnPanel;start=a;end=b;render();cal.close();panel?.querySelector('.dates').focus({preventScroll:true})}
}
const viewport=$('#viewport'),world=$('#world'),list=$('#list'),detail=$('#detail')
function view(map){
 viewport.hidden=!map;list.hidden=map
 $('#mapBtn').classList.toggle('active',map);$('#listBtn').classList.toggle('active',!map)
 if(map)position()
}
$('#mapBtn').onclick=()=>view(true);$('#listBtn').onclick=()=>view(false)
all('#houses button').forEach((btn,t)=>btn.onclick=()=>{
category=t;selected=null;render();reset();view(true);$('#area').scrollIntoView()
})
const clearDemo=$('#clearDemo')
clearDemo.onclick=()=>{
 if(!confirm('Удалить все ваши демо-бронирования «Тихой» в этом браузере?'))return
 try{localStorage.removeItem('tihaya-demo-v1')}catch{}
 saved=[];render()
}
function render(){
 clearDemo.hidden=!saved.length
 bar($('#search'),true);$('#search').removeAttribute('aria-busy');bar($('#filters'),false)
 const free=freeCount(),notice=$('#notice')
 notice.hidden=category===null&&free>0
 notice.textContent=''
 if(category!==null){
  const ids=homes.flatMap((h,i)=>h.t===category?[i]:[])
  const matches=ids.filter(i=>!status(i))
  notice.textContent='«'+types[category][0]+'» — №'+(ids[0]+1)+' и №'+(ids[1]+1)+'. '+(matches.length?'Выберите номер на карте или в списке.':count>types[category][1]?'До '+types[category][1]+' гостей в доме.':'Оба дома заняты в выбранные даты.')
 }
 if(!free)notice.textContent+=' На весь период нет свободных домов. Измените даты или сократите поездку.'
 $('#pins').innerHTML=homes.map((h,i)=>`<button aria-label="${h.name}, ${status(i)||'свободен'}" aria-pressed="${selected===i}" class="pin ${category===h.t?"related":""} ${status(i)?'unavailable':''} ${i===selected?'chosen':''}" style="left:${h.x}%;top:${h.y}%">${i+1}</button>`).join('')
 list.innerHTML=homes.map((h,i)=>`<button aria-pressed="${i===selected}" class="${category===h.t?"related":""} ${i===selected?'chosen':''}"><img loading="lazy" src="${pic(h.t)}" alt=""><b>${h.name}</b><span class="capacity">До ${h.cap} гостей</span><span class="rate">${money(h.price)} <span>/ ночь</span></span><span class="state ${mine(i)?"mine":""} ${status(i)?'limited':''}">${status(i)||'Свободен'}</span></button>`).join('')
 ;[all('.pin'),all('#list button')].forEach(arr=>arr.forEach((btn,i)=>btn.onclick=e=>{
  if(e.detail&&moved&&btn.classList.contains('pin'))return
  selected=i;category=null;render()
  const rect=detail.getBoundingClientRect()
  if(rect.bottom>innerHeight-16||rect.top<16)detail.scrollIntoView({block:rect.height>innerHeight-32?'start':'nearest'})
 }))
 detail.classList.toggle('invitation',selected===null)
 if(selected===null){
  detail.innerHTML=`<div class="invite"><svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 20 5 14v38l18 6 18-6 18 6V20l-11-4M23 38v20m18-20v14"/><path d="M46 17c0 9-13 21-13 21S20 26 20 17a13 13 0 0 1 26 0Z"/><circle cx="33" cy="17" r="4.5"/></svg>
  <h3>${free?'Доступно: '+houseCount(free):'Нет свободных домов'}</h3>
  <p>${free?'Выберите домик на карте или в списке, чтобы посмотреть фотографии и стоимость проживания.':'Попробуйте другие даты или сократите поездку.'}</p>
  ${free?'':'<button class="primary">Изменить даты</button>'}</div>`
  if(!free)detail.querySelector('button').onclick=()=>openDates($('#filters'))
  return
 }
 const h=homes[selected],why=status(selected)
 const message=mine(selected)?'В этот период у вас уже есть демо-бронь.':count>h.cap?'Дом вмещает до '+h.cap+' гостей. Вы указали '+count+'.':'Дом занят в выбранные даты.'
 detail.innerHTML=`<button class="photo"><img src="${pic(h.t)}" alt="${h.name}"><span>3 фото</span></button><div class="flex"><h3>${h.name}</h3><b>${why||'Свободен'}</b></div>До ${h.cap} гостей · ${h.spot}<p>${h.desc}</p><details class="amenities"><summary>Удобства в доме</summary>Кухня с посудой, холодильник, душ и санузел, полотенца, постельное бельё, отопление и Wi-Fi.</details>${why?'<p class="reason">'+message+'</p>':money(h.price)+' × '+nights(end-start)+'<br><b>'+money(h.price*(end-start))+'</b>'}<button class="primary">${why?(!mine(selected)&&h.cap<count?'Изменить число гостей':'Изменить даты'):'Забронировать'}</button>${why?'<button class="other">Выбрать другой дом</button>':''}`
 detail.querySelector('.photo').onclick=()=>gallery([h.t,h.t+3,h.t+9],0)
 detail.querySelector('.primary').onclick=()=>{if(!mine(selected)&&h.cap<count){$('#filters').scrollIntoView({block:'center'});$('#filters .steps button:enabled').focus({preventScroll:true})}else if(why)openDates($('#filters'));else book()}
 if(why)detail.querySelector('.other').onclick=()=>{selected=null;render();reset();$('.tools').scrollIntoView()}
}

let scale=1,x=0,y=0,moved=false,points=new Map(),prev
const clamp=(a,l,h)=>Math.max(l,Math.min(a,h))
function position(){
 if(viewport.hidden)return
 let w=viewport.clientWidth,h=viewport.clientHeight,W=Math.max(w,h*1.5)*scale,H=W/1.5
 x=clamp(x,w-W,0);y=clamp(y,h-H,0)
 world.style.width=W+'px';world.style.transform='translate('+x+'px,'+y+'px)'
}
function reset(){scale=1;x=y=0;position()}
function zoom(f,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){
 const next=clamp(scale*f,1,3);x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;position()
}
all('.zoom button').forEach((e,i)=>e.onclick=()=>i===2?reset():zoom(i?0.75:1.35))
function coords(){
 let [p,q=p]=points.values(),r=viewport.getBoundingClientRect()
 return [(p.clientX+q.clientX)/2-r.left,(p.clientY+q.clientY)/2-r.top,Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)]
}
world.onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);points.set(e.pointerId,e);moved=points.size>1;prev=coords()}
world.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 points.set(e.pointerId,e);let cur=coords(),dx=cur[0]-prev[0],dy=cur[1]-prev[1]
 if(!moved&&Math.hypot(dx,dy)<5)return
 moved=true;x+=dx;y+=dy;if(prev[2])zoom(cur[2]/prev[2],cur[0],cur[1]);else position();prev=cur
}
world.onpointerup=world.onpointercancel=e=>{points.delete(e.pointerId);if(points.size)prev=coords()}
new ResizeObserver(position).observe(viewport)
const booking=$('#booking'),order=$('#order')
function book(){
 if(selected===null||status(selected))return
 const h=homes[selected],n=end-start
 const summary=h.name+' · '+guests(count)+'<br>'+fmt(start,true)+' — '+fmt(end,true)+' · '+nights(n)
 order.innerHTML='<h3>Бронирование</h3>'+summary+'<form><p><b>Дополнительные услуги</b></p>'+extras.map(([name,price,unit],i)=>'<label><input type="checkbox" '+(services[i]?'checked':'')+'><span>'+name+' · <span class="serviceRate">'+money(price)+' '+(['за один сеанс (2 часа)','за один день'][i]||unit)+'</span></span></label>').join('')+
 '<div id="total"></div><label>Ваше имя<input name="guest" required maxlength="60" pattern=".*[^ ].*" autocomplete="name"></label><label>Телефон<input name="phone" type="tel" required placeholder="+7 (900) 000-00-00" autocomplete="tel"></label>Демо без оплаты. Контакты не отправляются.<button class="primary">Подтвердить бронь</button></form>'
 let form=order.querySelector('form'),phone=form.elements.phone
 function calc(){
 let sum=n*h.price
 const row=(label,v)=>'<div class="flex"><span>'+label+'</span><b>'+money(v)+'</b></div>'
 let rows=row(nights(n)+' × '+money(h.price),sum)
 services.forEach((yes,i)=>{if(yes){let factor=i===2?count*n:1,v=extras[i][1]*factor;sum+=v;rows+=row(extras[i][0]+' · '+factor+' × '+money(extras[i][1]),v)}})
 $('#total').innerHTML=rows+'<hr>'+row('Итого',sum)
 }
 all('form input[type=checkbox]').forEach((el,i)=>el.onchange=()=>{services[i]=el.checked;calc()})
 calc()
 phone.oninput=()=>{
  const value=phone.value.trim().replace(/\s+/g,' ')
  const digits=value.replace(/\D/g,'').slice(-10)
  const valid=!(value.startsWith('(')&&digits.length!==value.replace(/\D/g,'').length)&&/^(?:(?:\+?7|8)[ -]?)?(?:\([3489]\d{2,4}\)|[3489]\d{2})[ -]?\d+(?:[ -]\d+)*$/.test(value)
  const total=value.replace(/\D/g,'')
  const national=total.length===11&&/^[78]/.test(total)?total.slice(1):total.length===10&&!/^[78][ -]/.test(value)?total:''
  phone.setCustomValidity(valid&&(!value.startsWith('+')||total.length===11)&&/^[3489]\d{9}$/.test(national)&&!/^([0-9])\1{9}$/.test(digits)?'':'Введите российский номер, например +7 (900) 123-45-67')
 }
 form.onsubmit=e=>{
 e.preventDefault();phone.oninput();if(!form.reportValidity())return
 if(status(selected)){booking.close();render();return}
 const contact=[form.elements.guest.value,phone.value].join(' · ')
 saved.push({i:selected,start,end})
 try{localStorage.setItem('tihaya-demo-v1',JSON.stringify(saved))}catch{}
 order.innerHTML='<h3>Демо-бронь подтверждена</h3>'+summary+'<p>Заезд с 15:00 · Выезд до 12:00</p><div class="receipt">'+$('#total').innerHTML+'</div><p style="overflow-wrap:anywhere"></p><p>Выбранные ночи отмечены занятыми в этом браузере. Оплата не проводилась, данные не отправлены.</p><button class="primary">Готово</button>'
 order.querySelector('.receipt+p').textContent=contact;order.querySelector('button').onclick=()=>booking.close();booking.scrollTop=0
 services.fill(false);render()
 }
 booking.showModal();booking.scrollTop=0
}
const light=$('#light'),photos=['night',3,7,6,4,5,8,0,9,1,10,2,11,'day']
function gallery(items,i){
 const img=light.querySelector('img')
 const show=step=>{
  i=(i+step+items.length)%items.length
  img.src=pic(items[i])
  light.querySelector('span').textContent=(i+1)+' / '+items.length
  if(step&&!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.25},{opacity:1}],{duration:270,easing:'ease-out'})
 }
 light.querySelectorAll('div button').forEach((b,k)=>b.onclick=()=>show(k?1:-1))
 light.onkeydown=e=>{if(e.key==='ArrowRight')show(1);if(e.key==='ArrowLeft')show(-1)}
 let sx,sy;light.ontouchstart=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY};light.ontouchend=e=>{let dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-sy))show(dx<0?1:-1)}
 show(0);light.showModal()
}
$('#photos').innerHTML=photos.slice(0,5).map((p,i)=>'<button aria-label="Открыть фото '+(i+1)+'"><img data-src="'+pic(p)+'" alt=""></button>').join('')
all('#photos button').forEach((b,i)=>b.onclick=()=>gallery(photos,i))
render()


const loadPhoto=img=>{img.src=img.dataset.src;img.removeAttribute('data-src')}
const lazy='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){lazy.unobserve(entry.target);loadPhoto(entry.target)}
},{rootMargin:'450px 0px'}):null
all('img[data-src]').forEach(img=>lazy?lazy.observe(img):loadPhoto(img))

// Keep all content visible without JavaScript and when motion is reduced.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const running=new Map()
const lightPhotoMotion=matchMedia('(max-width:760px), (hover:none) and (pointer:coarse)')
function settle(node){
 const animation=running.get(node)
 if(animation){animation.cancel();running.delete(node)}
}
function reveal(node,kind='text',delay=0){
 if(!node||reduced.matches)return
 settle(node)
 // On touch screens avoid animated clipping and scaling of decoded photos.
 if(kind==='photo'&&lightPhotoMotion.matches){
  const img=node.matches('img')?node:node.querySelector('img')
  if(!img?.complete||!img.naturalWidth)return
  const anim=node.animate([{opacity:.68},{opacity:1}],{duration:520,delay:Math.min(delay,100),easing:'ease-out',fill:'backwards'})
  running.set(node,anim)
  anim.onfinish=()=>{if(running.get(node)===anim)running.delete(node)}
  return
 }
 const frames={
  scene:[{scale:'1.045',filter:'brightness(.84)'},{scale:'1',filter:'brightness(1)'}],
  text:[{opacity:.15,translate:'0 22px'},{opacity:1,translate:'0 0'}],
  photo:[{clipPath:'inset(9% 0 9% 0 round 18px)',scale:'.965',opacity:.4},{clipPath:'inset(0 round 18px)',scale:'1',opacity:1}],
  pin:[{scale:'.65',opacity:.18},{scale:1,opacity:1}]
 }
 const anim=node.animate(frames[kind],{duration:{scene:1400,text:1050,photo:1200,pin:900}[kind]+(innerWidth<=760?220:0),delay,easing:'cubic-bezier(.25,.46,.45,.94)',fill:'backwards'})
 running.set(node,anim)
 anim.onfinish=()=>{if(running.get(node)===anim)running.delete(node)}
}
function finishMotion(){for(const node of running.keys())settle(node)}
reduced.addEventListener('change',finishMotion)
for(const evt of ['pointerdown','focusin'])document.addEventListener(evt,e=>{
 for(const node of running.keys())if(node.contains(e.target)||e.target.contains(node))settle(node)
},true)
if(!location.hash||location.hash==='#home'){
 all('h1,.lead p').forEach((el,i)=>reveal(el,'text',i*125))
}
if('IntersectionObserver' in window){
 let last=scrollY,down=true
 addEventListener('scroll',()=>{
  if(scrollY===last)return
  const next=scrollY>last
  down=next;last=scrollY
 },{passive:true})
 const targets=all('#about>div,main section>small,main section>h2,#area .wrap>small,#area h2,#filters,.tools,.layout,.cards article,#rest>p,#photos button,#faq details,footer .intro>div')
 const armed=new Set(targets)
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const el=entry.target
   if(!entry.isIntersecting){
    if(entry.boundingClientRect.top>=innerHeight)armed.add(el)
    continue
   }
   if(!armed.delete(el)||!down||reduced.matches)continue
   const i=[...el.parentElement.children].indexOf(el)
   if(el.matches('.layout')){
    if(!viewport.hidden)all('.pin').forEach((pin,j)=>reveal(pin,'pin',j*110))
   }else if(el.matches('.cards article')){
    const delay=innerWidth>760?i*120:0
    reveal(el.querySelector('img'),'photo',delay)
    el.querySelectorAll('h3,p,b,button').forEach(n=>reveal(n,'text',delay+110))
   }else if(el.matches('#photos button'))reveal(el,'photo',i*110)
   else reveal(el,'text',Math.min(i,3)*110)
  }
 },{threshold:0})
 targets.forEach(el=>observer.observe(el))
}
