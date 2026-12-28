const $=s=>document.querySelector(s), dialog=$('dialog'), left=$('#left'), right=$('#right')
const groups={0:'Руды и металлы',9:'Шкуры и растения',13:'Древесина и смолы',18:'Отделка и реагенты',22:'Редкости и обломки',25:'Составные материалы'}
const names='Железная руда|Медная руда|Серебряная руда|Золотая руда|Уголь|Самородки чистого серебра|Метеоритное железо|Чистое серебро|Цветное золото|Шкура|Крапива|Рога|Кожа акулы|Брёвна|Экзотическая древесина|Древки|Сосновая смола|Каменная смола|Порошок эмали|Яшма|Acidum chloridum|Бура|Драконий коготь|Обломок оружия|Сломанный топор|Сталь|Кожа|Набивка'.split('|')
const recipes=[[[0,3],[4,2]],[[9,1]],[[26,1],[10,3]]]
const seed={prices:[4,8,55,15,3,1000,985,78,0,13,3,19,0,6,9,13,9,0,0,0,0,0,0,500,1],pics:{},margin:25,items:[]}
const bascinet={name:'Бацинет с забралом',slot:'Голова',tier:7,weight:6.2,a:135,b:119,c:52,fee:210,parts:[[25,56],[26,4],[27,6]],cat:0,kind:'Латный',demo:true,sketch:false,drawing:'engraving',real:true}
seed.items.push(structuredClone(bascinet))
const weaponTypes=['Топор','Короткий меч','Длинный меч','Древковое','Дробящее','Сабля','Кинжал']
function classify(x){
 const term=(x.name+' '+x.slot).toLowerCase()
 const tests=[/топор|секир/,/коротк|тесак/,/длинн|двуруч/,/копь|алебард|пик[аи]|древков/,/булав|молот|дубин|дробящ/,/сабл/,/кинжал/]
 return weaponTypes[tests.findIndex(r=>r.test(term))]||''
}
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
const tabs=['Броня','Оружие','Склад','Заказы','Лавка','Бухгалтерия','Настройки','Заказчики'], tiers=Array.from({length:11},(_,i)=>i), stats=['Колющий','Режущий','Дробящий']
const money=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' <sup>гр.</sup> <i role="img" aria-label="грошей" title="Гроши"></i>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const unit=(id,p=db.prices)=>id<25?p[id]:cost(recipes[id-25],p)/2
const cost=(parts,p=db.prices)=>parts.reduce((sum,[id,q])=>sum+unit(id,p)*q,0)
const round=n=>Math.round((n+Number.EPSILON)*100)/100
const total=x=>round((cost(x.parts)+x.fee)*(1+db.margin/100))
const types=['Бригантинный','Латный','Кольчуга','Полубригантинный']
let kind='',panel=false,active=-1,cart=null
function options(arr,value){return arr.map(t=>`<option ${t===value?'selected':''}>${esc(t)}</option>`).join('')}
const slots=['Шлем','Койф','Бармица','Кольчуга','Нагрудник','Защита рук','Кисти','Поножи','Сабатоны']
const motifs=[
'M6 30Q3 12 14 3Q33 10 33 22L38 27L24 37Z M11 33L14 20L33 17M16 24L34 21M21 29L31 26',
'M6 33L10 21Q6 4 20 4T30 21L34 33Q20 39 6 33ZM14 15Q20 9 26 15V21L20 27L14 21ZM10 30L18 34M30 30L22 34',
'M10 7Q20 11 30 7Q29 18 37 29Q21 38 3 29Q11 18 10 7ZM10 12Q20 16 30 12M7 23Q20 31 33 23M6 27Q20 34 34 27M16 17L14 25M24 17L26 25',
'M14 5L6 8L2 21L9 24L12 17L10 35H30L28 17L31 24L38 21L34 8L26 5Q20 15 14 5ZM12 25H28M12 30H28M13 13L27 21M27 13L13 21',
'M12 4Q20 12 28 4L32 7Q28 15 34 18L29 35H11L6 18Q12 15 8 7L12 4ZM12 14L20 18L28 14M20 18V29M11 29Q20 33 29 29',
'M8 16Q5 4 20 4T32 16L29 20L31 26L26 28L25 36L15 34L14 26L10 24L11 20ZM8 16Q20 20 32 16M11 21Q20 25 29 21M14 26L26 28',
'M13 34L10 25L4 18Q6 14 12 19L10 9Q11 5 15 8L18 16L17 5Q19 2 22 5L23 15L25 6Q28 4 29 8L28 17L32 11Q36 10 35 15L30 26L29 35ZM12 25L30 26M14 20L29 21M13 30L29 31',
'M8 7L18 4L17 19L14 35H6L9 20ZM22 4L32 7L31 20L34 35H26L23 19ZM9 17L17 15M23 15L31 17M9 21L17 19M23 19L31 21',
'M7 9L19 7L21 17Q26 25 37 28L35 32H5L4 24ZM6 16L20 14M5 21L21 18M10 28L24 21M18 30L28 24M26 31L32 26']
let slotFilter='',sortMode='',reorder=false,visibleIds=[],stockPics,stockChanged=false,editIcons
function category(x){
 if(x.cat)return x.kind||''
 if(typeof x.category==='string'&&x.category)return x.category
 if(x.slot==='Без категории')return ''
 const terms=[/шлем|бацинет|хундс|цервель|голова|шишак/,/койф|чепец/,/бармиц|авентал|шея/,/кольчуг/,/торс|кирас|нагруд|бригантин/,/руки|наруч|защита рук|наплеч/,/кист|перчат|рукавиц/,/понож|ноги|бедр/,/стоп|сапог|сабатон/]
 for(const text of [x.name,x.slot]){
  const n=terms.findIndex(re=>re.test(text.toLowerCase()))
  if(n>=0)return slots[n]
 }
 return ''
}
const weaponPaths=[
'M9 36L26 4L29 6L13 37ZM22 7Q30 13 36 12Q38 21 29 25L25 17L19 14L15 13L17 6Z',
'M6 34L14 26M7 21L19 33M12 24L25 7L36 4L33 15L16 28ZM15 25L31 9M4 32L8 36',
'M4 36L14 26M6 21L19 34M11 24L36 3L16 29ZM4 33L7 36M15 24L31 9',
'M4 37L25 12M6 38L27 14M23 14L26 6L38 2L34 14L26 17ZM23 10L31 18M26 13L34 6',
'M6 33L23 16L26 19L9 36ZM17 12L22 5L30 4L36 10L35 19L28 23ZM22 6L34 18M18 10L30 22M27 16L35 8',
'M5 28Q1 35 10 36L17 27L13 23L5 28ZM8 21L20 32M13 23Q29 17 35 3Q36 20 17 27Z',
'M5 34L14 24L17 27L8 37ZM8 20L21 32M13 23L19 13L34 6L27 21L18 27ZM18 22L30 10']
let editNames,dir=1
const iconKey=(i,c=cat)=>c?'w'+i:String(i)
function slotArt(i,pics,name){
 const pic=pics[iconKey(i)],index=(cat?weaponTypes:slots).indexOf(name)
 if(pic)return art({pic})
 if(index<0)return '<b>'+esc(name.slice(0,2))+'</b>'
 return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${(cat?weaponPaths:motifs)[index]}"/></svg>`
}
function squares(value,editor=false){
 const pics=editor?editIcons:db.slotPics,list=editor?editNames:db.categories[cat]
 return `<div class="squares">${list.map((name,i)=>`<button class="picker square" type="button" aria-label="${esc(name)}" title="${esc(name)}" aria-pressed="${value===name}" onclick="${editor?'editSlot':'filterSlot'}(${i})">${slotArt(i,pics,name)}</button>`).join('')}
 <button class="picker square gear" type="button" title="Настроить категории" aria-label="Настроить категории" onclick="${editor?'toggleIcons()':'iconDialog()'}">⚙</button></div>`
}
function filterSlot(i){
 const n=db.categories[cat][i];slotFilter=slotFilter===n?'':n;showCatalog()
}
function editSlot(i){
 const f=$('form');f.elements.slot.value=editNames[i]
 $('#editSquares').innerHTML=squares(editNames[i],true)
}
function categoryOptions(value){
 return '<option value="">Без категории</option>'+editNames.map(n=>`<option value="${esc(n)}" ${n===value?'selected':''}>${esc(n)}</option>`).join('')
}
function iconGrid(){
 return `<div class="addGroup"><input id="newGroup" maxlength="45" aria-label="Новая категория" onkeydown="if(event.key==='Enter'){event.preventDefault();addGroup()}"><button type="button" onclick="addGroup()">＋ Категория</button></div>
 <div class="iconGrid">${editNames.map((name,i)=>`<div><button class="picker square" type="button" aria-label="Загрузить изображение" onclick="chooseIcon(${i},this)">${slotArt(i,editIcons,name)}</button><span>${esc(name)}</span><button type="button" class="picker resetIcon" title="Вернуть исходный значок" onclick="delete editIcons[iconKey(${i})];refreshIcons()">↺</button><button class="picker deleteGroup" type="button" onclick="dropGroup(${i})">Удалить</button></div>`).join('')}</div>`
}
function refreshIcons(){
 $('#iconGrid').innerHTML=iconGrid()
 if(document.getElementById('editSquares')){
  const sel=$('form').elements.slot
  sel.innerHTML=categoryOptions(sel.value)
  $('#editSquares').innerHTML=squares(sel.value,true)
 }
}
function addGroup(){
 const n=$('#newGroup').value.trim().replace(/\s+/g,' ')
 if(!n||editNames.some(m=>m.toLowerCase()===n.toLowerCase())||n.toLowerCase()==='без категории')return alert('Введите уникальное название категории.')
 editNames.push(n);refreshIcons()
}
function dropGroup(i){
 const name=editNames[i],used=db.items.filter(x=>x.cat===cat&&category(x)===name).length
 if(!confirm('Удалить категорию «'+name+'»?'+(used?' Предметы останутся без категории ('+used+').':'')))return
 editNames.splice(i,1)
 for(let j=i;j<editNames.length;j++){
  const next=editIcons[iconKey(j+1)]
  if(next)editIcons[iconKey(j)]=next;else delete editIcons[iconKey(j)]
 }
 delete editIcons[iconKey(editNames.length)];refreshIcons()
}
function beginGroups(){
 editNames=db.categories[cat].slice();editIcons={...db.slotPics}
}
function groupBook(items){
 const categories=db.categories.slice()
 categories[cat]=editNames.slice()
 return {...db,categories,slotPics:editIcons,items:items.map(x=>x.cat!==cat||!category(x)||editNames.includes(category(x))?x:{...x,category:'',slot:'Без категории',kind:cat?'':x.kind})}
}
function saveGroups(){
 commit(groupBook(db.items),()=>{slotFilter='';kind=''})
}
function toggleIcons(){
 const grid=$('#iconGrid');grid.hidden=!grid.hidden
 if(!grid.hidden)refreshIcons()
}
function iconDialog(){
 beginGroups()
 dialog.innerHTML='<form><h2>Категории · '+tabs[cat]+'</h2><p>Нажмите на рисунок, чтобы заменить его. Стрелка возвращает исходный значок.</p><div id="iconGrid">'+iconGrid()+'</div><div class="actions"><button type="button" onclick="dialog.close()">Отмена</button><button type="button" class="save red" onclick="saveGroups()">Сохранить</button></div></form>'
 dialog.showModal()
}
function chooseIcon(i,btn){
 const target=editIcons,input=document.createElement('input'),name=editNames[i]
 input.type='file';input.hidden=true;input.accept=imageFormats
 btn.closest('form').append(input)
 input.onchange=async()=>{await upload(input,url=>{const j=editNames.indexOf(name);if(j>=0&&target===editIcons&&input.isConnected){target[iconKey(j)]=url;refreshIcons()}},160);input.remove()}
 input.click()
}
function sortBy(id){
 dir=sortMode===id?-dir:1;sortMode=id;reorder=false;showCatalog()
}
function catalogTools(){
 $('#catalogTools').innerHTML=squares(slotFilter)+`<div class="sortLine">
 <button class="picker mode" title="Ручная расстановка" aria-label="Переместить вручную" aria-pressed="${reorder}" onclick="sortMode='';dir=1;reorder=!reorder;showCatalog()">⠿</button>
 ${[['tier','Тир'],['kind','Тип'],['name',sortMode==='name'&&dir<0?'Я–А':'А–Я']].map(([id,label])=>`<button class="picker mode" title="${id==='kind'?'По типу, затем по тиру':label}" aria-pressed="${sortMode===id}" onclick="sortBy('${id}')">${label} ${sortMode===id?(dir>0?'↑':'↓'):'↕'}</button>`).join('')}
 </div>${slotFilter?'<button class="picker mode" onclick="slotFilter=&quot;&quot;;showCatalog()">'+esc(slotFilter)+' ×</button>':''}${reorder?'<em>Тяните за ⠿ или используйте стрелки ↑ ↓.</em>':''}`
}
function sorted(ids){
 if(!sortMode)return ids
 const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
 return ids.sort((i,j)=>{
  const a=db.items[i],b=db.items[j]
  if(sortMode==='name')return dir*collator.compare(a.name,b.name)
  return dir*((sortMode==='kind'?collator.compare(a.kind||'яяя',b.kind||'яяя'):0)||a.tier-b.tier)
 })
}
function shiftItem(from,to){
 const ids=visibleIds.slice(),a=ids.indexOf(from),b=ids.indexOf(to)
 if(!reorder||busy||a<0||b<0||a===b)return
 const items=db.items.slice(),moved=ids.map(i=>items[i])
 moved.splice(b,0,...moved.splice(a,1))
 const selected=items[chosen]
 ids.forEach((id,k)=>items[id]=moved[k])
 return commit({...db,items},()=>{chosen=items.indexOf(selected)})
}
function grip(i){
 return `<button class="picker grip" aria-label="Переместить ${esc(db.items[i].name)}" onpointerdown="dragEntry(event,${i})" onkeydown="arrowEntry(event,${i})">⠿</button>`
}
async function arrowEntry(e,i){
 const delta={ArrowUp:-1,ArrowDown:1}[e.key];if(!delta)return
 e.preventDefault()
 const next=visibleIds[visibleIds.indexOf(i)+delta]
 if(next!=null){await shiftItem(i,next);document.querySelector('[data-row="'+next+'"] .grip')?.focus()}
}
function dragEntry(e,i){
 if(e.button!==0||busy)return
 e.preventDefault()
 const b=e.currentTarget,row=b.closest('.entry'),rows=[...document.querySelectorAll('#entries .entry')]
 let to=i,frame,y=e.clientY
 b.setPointerCapture(e.pointerId)
 row.classList.add('lifting')
 function move(){
  frame=0
  const speed=y<68&&scrollY>0?-9:y>innerHeight-68&&scrollY+innerHeight<document.documentElement.scrollHeight?9:0
  if(speed)window.scrollBy(0,speed)
  const target=rows.find(r=>r.getBoundingClientRect().bottom>=y)||rows.at(-1)
  to=+target.dataset.row
  rows.forEach(r=>{r.classList.toggle('above',r===target&&to<i);r.classList.toggle('below',r===target&&to>i)})
  if(speed)frame=requestAnimationFrame(move)
 }
 b.onpointermove=ev=>{y=ev.clientY;if(!frame)frame=requestAnimationFrame(move)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=ev=>{
  cancelAnimationFrame(frame)
  b.onpointermove=b.onpointerup=b.onpointercancel=b.onlostpointercapture=null
  rows.forEach(r=>r.classList.remove('lifting','above','below'))
  if(ev.type==='pointerup')shiftItem(i,to)
 }
 move()
}
// Keep no as the immutable journal link. The two visible serials are independent.
const tradeLabel=j=>(j.cat===4?'Товар ':'Заказ ')+j.serial
function assignSerials(d){
 const next={3:1,4:1}
 const byId=new Map()
 for(const j of d.jobs){
  if(![3,4].includes(j.cat))throw Error('Неизвестный раздел книги')
  j.serial??=next[j.cat]
  if(!Number.isSafeInteger(j.serial)||j.serial<next[j.cat])throw Error('Неверная нумерация записей')
  next[j.cat]=j.serial+1
  byId.set(j.no,j)
 }
 for(const k of [3,4]){
  const saved=d.nextSerial?.[k]
  if(Number.isSafeInteger(saved))next[k]=Math.max(next[k],saved)
 }
 d.nextSerial=next
 for(const row of [...d.moves,...d.log]){
  const j=byId.get(row.jobNo)
  if(!j)continue
  const ref='№'+j.no+' · '
  if(typeof row.note==='string'&&row.note.endsWith(ref+j.name))row.note=row.note.replace('Заказ '+ref,ref).replace(ref,tradeLabel(j)+' · ')
 }
}
function listSingles(d,batch,time){
 const first=d.jobs.length
 for(const line of batch.lines){
  if(!Number.isSafeInteger(line.qty)||line.qty<1||line.qty>10000)throw Error('Проверьте количество.')
  for(let n=0;n<line.qty;n++){
   const job={cat:4,no:d.nextNo++,serial:d.nextSerial[4]++,state:'draft',name:line.name,take:!!batch.take,time,lines:[{...structuredClone(line),qty:1}]}
   d.jobs.push(job)
   applyTrade(d,d.jobs.length-1,'listed',time)
  }
 }
 return first
}
function setPrices(book,i,prices){
 const j=book.jobs[i]
 if(j?.cat!==4||j.state!=='listed'||prices.length!==j.lines.length||!prices.every(n=>Number.isFinite(n)&&n>=0&&n<=1e8))throw Error('Проверьте цену и статус товара.')
 const d=structuredClone(book)
 d.jobs[i].lines.forEach((l,k)=>l.price=round(prices[k]))
 return d
}
function editShopPrice(){
 const i=active,j=db.jobs[i]
 if(busy||j?.cat!==4||j.state!=='listed')return
 dialog.innerHTML=`<form id="shopPrice"><small>${tradeLabel(j)}</small><h2>Цена в лавке</h2>
 ${j.lines.map((l,k)=>`<label>${esc(l.name)} · гр. за штуку${numeric(l.price,'name="price'+k+'"')}</label>`).join('')}
 <div class="actions"><button type="button" onclick="dialog.close()">Отмена</button><button type="submit" class="red">Сохранить цену</button></div></form>`
 const form=$('#shopPrice')
 form.onsubmit=e=>{
  e.preventDefault()
  if(!form.reportValidity()||db.jobs[i]!==j)return
  const d=setPrices(db,i,j.lines.map((l,k)=>form.elements['price'+k].valueAsNumber))
  return commit(d,()=>{cart=structuredClone(d.jobs[i]);effect='write'})
 }
 dialog.showModal()
 form.elements.price0.select()
}
function numberJobs(d){
 let max=0
 const seen=new Set()
 for(const [i,j] of d.jobs.entries()){
  j.no??=i+1
  if(!Number.isSafeInteger(j.no)||j.no<1||seen.has(j.no))throw Error('Неверная нумерация заказов')
  seen.add(j.no);max=Math.max(max,j.no)
 }
 d.nextNo=Math.max(max+1,Number.isSafeInteger(d.nextNo)?d.nextNo:1)
 // Before v11 automatic rows carried only the order number and customer.
 for(const group of ['moves','log'])for(const row of d[group]){
  if(Object.hasOwn(row,'jobNo'))continue
  const re=group==='moves'?/^(?:Списание|Возврат) №(\d+) · /:/^(?:Заказ|Верстак|Верстак · лавка|Продажа|Отмена продажи|Отмена заказа|Возврат за верстак) №(\d+) · /
  const m=re.exec(row.note)
  row.jobNo=m&&d.jobs.some(j=>j.no===+m[1]&&j.name===row.note.slice(m[0].length))?+m[1]:null
 }
}
function withoutRecord(book,group,index){
 const d=structuredClone(book),row=d[group][index]
 const no=group==='jobs'?row.no:row.jobNo
 const job=no?d.jobs.find(j=>j.no===no):null
 const matches=x=>job?x.jobNo===no:x===row
 const spent=d.moves.filter(matches)
 const logs=d.log.filter(matches)
 for(const m of spent)for(const [id,q] of m.changes)d.stock[id]-=q
 for(const [id,q] of d.stock.entries())if(q<0||q>1e9)throw Error('После удаления остаток «'+names[id]+'» выйдет за допустимые пределы. Сначала исправьте остаток на складе.')
 if(job)d.jobs.splice(d.jobs.indexOf(job),1)
 d.moves=d.moves.filter(m=>!matches(m))
 d.log=d.log.filter(l=>!matches(l))
 const details=d.stock.map((q,id)=>q===book.stock[id]?'':names[id]+' '+(q>book.stock[id]?'+':'')+(q-book.stock[id])).filter(Boolean)
 const diff=round(balance(d)[2]-balance(book)[2])
 return {d,info:(job?'Будет удалена запись «'+tradeLabel(job)+' · '+job.name+'», включая связанные записи склада и бухгалтерии. ':'Будет удалена запись «'+row.note+'». ')+(details.length?'Изменение остатков — '+details.join(', ')+'. ':'Остатки не изменятся. ')+(logs.length?'Изменение баланса — '+(diff>0?'+':'')+diff.toLocaleString('ru')+' гр.':'')}
}
function removeBtn(group,i){
 return `<button class="picker ember" type="button" title="Удалить запись" aria-label="Удалить запись" onclick="askBurn(this,'${group}',${i})"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 6H21M6 6L7 21H17L18 6M9 6V3H15V6M10 10V17M14 10V17"/></svg></button>`
}
function askBurn(btn,group,i){
 if(busy)return
 if(dirty)return alert('Сначала сохраните изменения.')
 let plan
 try{plan=withoutRecord(db,group,i)}catch(e){return alert(e.message)}
 dialog.innerHTML='<h2>Удалить запись?</h2><p>'+esc(plan.info)+'</p><div class="actions"><button onclick="dialog.close()">Оставить</button><button class="red" id="burnYes">Удалить</button></div>'
 $('#burnYes').onclick=async()=>{
  dialog.close()
  playFx('fire')
  const el=btn.closest('.ticket,details,.tradeRow')
  if(el&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   busy=true;document.body.inert=true
   const ash=document.createElement('span')
   ash.className='ash'
   for(let k=0;k<14;k++){
    const spark=document.createElement('i')
    spark.style.cssText='top:'+Math.random()*100+'%;animation-delay:'+Math.random()*.46+'s'
    ash.append(spark)
   }
   el.append(ash);el.classList.add('burning')
   await new Promise(resolve=>setTimeout(resolve,880))
   ash.remove();busy=false
  }
  await commit(plan.d,()=>{cart=null;active=-1})
  el?.classList.remove('burning')
 }
 dialog.showModal()
}
function stockImage(input,i){
 const ref=stockPics
 return upload(input,url=>{
  if(cat!==2||stockPics!==ref)return
  ref[i]=url;stockChanged=true
  input.previousElementSibling.innerHTML=thumb(i,ref)
  stockDirty()
 },280)
}
function migrate(d){
 d.slotPics??={}
 const old=!d.categories
 d.categories??=[slots.slice(),weaponTypes.slice()]
 if(!Array.isArray(d.categories)||d.categories.length!==2||!d.categories.every(a=>Array.isArray(a)&&a.every(n=>typeof n==='string'&&n.trim())&&new Set(a).size===a.length))throw Error('Неверные категории')
 d.stock??=names.map(()=>0)
 d.jobs??=[];d.log??=[];d.moves??=[];numberJobs(d);assignSerials(d);restorePatronEvents(d)
 if(!d.sampleCleanup){
  const obsolete=new Set(['Хундсгугель','Мрачный цервельер','Миланская кираса','Латные перчатки','Рыцарский бацинет','Кольчуга','Латные сапоги','Длинный меч','Боевой топор','Рыцарская булава'])
  d.items=d.items.filter(x=>!x.demo||!obsolete.has(x.name)||x.pic||x.photo)
  d.sampleCleanup=true
 }
 for(const x of d.items){
  x.uid ||= newId()
  if(old&&x.cat&&!x.kind)x.kind=classify(x)
  if(old){
   const name=category(x)||x.slot.trim()
   if(name&&name!=='Без категории'){
    if(!d.categories[x.cat].includes(name))d.categories[x.cat].push(name)
    if(x.cat)x.kind=name;else x.category=name
   }
  }
  x.kind??=x.demo&&!x.cat?(x.name==='Кольчуга'?'Кольчуга':'Латный'):''
 }
 return d
}
let storage
try{storage=window.localStorage;storage.getItem('forgeTheme')}catch{storage=null}
const key='forge-v1:'+location.pathname, online=!!(cloud.url||cloud.key)
let db=structuredClone(seed), revision=0,cat=0,tier=0,query='',chosen=0,draft,dirty=false,busy=false
async function api(body){
 const r=await fetch(cloud.url.replace(/\/$/,'')+'/rest/v1/forge_book?id=eq.1'+(body?'&rev=eq.'+revision:''),{
 method:body?'PATCH':'GET',headers:{apikey:cloud.key,'Content-Type':'application/json',Prefer:'return=representation'},body:body&&JSON.stringify({data:body,rev:revision+1})})
 if(!r.ok) throw Error('Ошибка базы ('+r.status+'). Проверьте config.js и SQL.')
 const [row]=await r.json()
 if(!row)throw Error('Книга изменилась или недоступна. Обновите страницу.')
 revision=row.rev
 return row.data
}
async function commit(next,after){
 if(busy)return
 busy=true
 document.body.inert=true
 try{
 if(online)await api(next)
 else if(storage){
  try{storage.setItem(key,JSON.stringify(next))}
  catch(err){
   if(err.name!=='SecurityError')throw err
   storage=null
  }
 }

 db=next;dirty=false;dialog.close();after?.();render();showEffects()
 }catch(e){
  const msg='Запись не сохранена. '+e.message
  if(cat===2&&$('#stockStatus'))$('#stockStatus').textContent=msg
  else alert(msg)
 }
 finally{busy=false;document.body.inert=false}
}
function theme(dark){
 document.body.classList.toggle('dark',dark)

 $('#theme').setAttribute('aria-checked',dark)
}
theme(storage?.forgeTheme!=='light')
$('#theme').onclick=()=>{theme(!document.body.classList.contains('dark'));try{if(storage)storage.forgeTheme=document.body.classList.contains('dark')?'dark':'light'}catch{}}
const cross='<svg class="cross" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M21 6Q32 11 43 6L37 24L40 27L58 21Q53 32 58 43L40 37L37 40L43 58Q32 53 21 58L27 40L24 37L6 43Q11 32 6 21L24 27L27 24Z"/><path fill="var(--paper)" d="M32 24L40 32L32 40L24 32Z"/><path fill="currentColor" d="M32 28L36 32L32 36L28 32Z"/></svg>'
const helmet=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 235" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.65" shape-rendering="geometricPrecision">
<path d="M28 188Q33 163 31 124C30 84 39 55 54 22L60 8Q62 5 65 9C90 24 117 34 139 62Q157 83 165 108L174 119L173 132Q179 141 181 152L171 177Q166 194 167 211L161 216Q128 226 87 216L32 197L22 195L21 190Z"/>
<path d="M74 119Q117 91 155 102L165 108M89 132Q123 108 153 110L171 119M90 132L132 120L151 115L171 122M151 115L153 110M173 132L153 123L91 135"/>
<path d="M82 139Q132 137 181 152M179 156Q132 143 82 143L69 137L64 125L71 116M71 140L87 175Q103 201 161 203L167 197"/>
<circle cx="68" cy="126" r="9"/><circle cx="68" cy="126" r="3"/>
<path stroke-width="1.8" d="M42 119Q44 80 57 49M64 16Q77 30 101 44M54 123L52 155Q52 182 46 193M28 188Q53 192 86 207Q126 221 166 209M148 126L161 135L172 137M155 108L160 111M87 113L93 109M81 113L87 109M93 173L106 189M103 178L115 193M116 184L126 196M131 190L138 198"/>
<path stroke-width="3.5" d="M113 156v1M125 157v1M137 158v1M149 159v1M161 160v1M119 166v1M131 167v1M143 168v1M155 169v1M125 176v1M137 177v1M149 178v1M39 181v.5M63 194v.5M96 205v.5M132 210v.5M158 207v.5"/>
</svg>`
const hasDrawing=x=>x.pic||x.sketch||x.drawing
const hasPhoto=x=>x.photo||x.real
const photoArt=x=>x.photo?'<img alt="" src="'+esc(x.photo)+'">':x.real?'<span class="sample steel"></span>':''
const art=x=>!hasDrawing(x)&&hasPhoto(x)?photoArt(x):x.drawing?'<span class="sample '+(x.drawing==='miniature'?'miniature':'engraved')+'"></span>':x.pic?'<img alt="" src="'+esc(x.pic)+'">':x.sketch?'<span class="hound" role="img" aria-label="Эскиз хундсгугеля">'+helmet+'</span>':'<span class="blank">'+cross+'</span>'
function hero(x){
 const both=hasDrawing(x)&&hasPhoto(x)
 const label=both?'Показать фото':hasPhoto(x)?'Добавить рисунок':'Добавить фото'
 return `<div class="hero"><div class="exhibit">
 <button type="button" class="picker front" aria-label="Изменить изображения" onclick="edit(chosen)"><span class="plane">${art(x)}</span>${both?'<span class="plane back">'+photoArt(x)+'</span>':''}</button>
 <button type="button" class="choose eye" title="${label}" aria-label="${label}" ${both?'aria-pressed="false" onclick="flipArt(this)"':'onclick="edit(chosen)"'}>
 <svg viewBox="0 0 36 30" width="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 15Q18-4 34 15Q18 34 2 15ZM6 8Q18-2 30 8M14 27Q18 29 22 27"/><circle cx="18" cy="15" r="7"/><circle cx="18" cy="15" r="3" fill="currentColor"/>${both?'':'<path d="M28 25h7m-3.5-3.5v7"/>'}</svg></button></div></div>`
}
function flipArt(btn){
 const on=btn.parentElement.classList.toggle('reveal')
 btn.setAttribute('aria-pressed',String(on))
 btn.title=on?'Показать рисунок':'Показать фото'
 btn.setAttribute('aria-label',btn.title)
}

function picker(i){
 const x=db.items[i]
 return '<button class="picker" title="Загрузить SVG, PNG, WebP, JPEG или AVIF" aria-label="Загрузить изображение — '+esc(x.name)+'" onclick="pickItem('+i+')">'+art(x)+'</button>'
}
function pickItem(i){
 const input=document.createElement('input')
 input.type='file';input.accept=imageFormats
 input.onchange=()=>upload(input,pic=>{
 const items=db.items.slice()
 items[i]={...items[i],pic,sketch:false,drawing:null}
 return commit({...db,items},()=>{chosen=i})
 })
 input.click()
}
function navigate(n,discard=false){
 if(busy)return
 if(dirty&&!discard){
  dialog.innerHTML=`<h2>Несохранённые изменения</h2><p>Оставить правки или перейти в раздел «${tabs[n]}»?</p><div class="actions"><button onclick="dialog.close()">Остаться</button><button id="discard">Уйти без сохранения</button>${cat===2?'<button class="red" id="saveGo">Сохранить и перейти</button>':''}</div>`
  $('#discard').onclick=()=>{dialog.close();navigate(n,true)}
  if(cat===2)$('#saveGo').onclick=()=>{dialog.close();saveStock(n)}
  dialog.showModal();return
 }
 dirty=false;slotFilter='';sortMode='';reorder=false;kind='';panel=false;active=-1;cart=null;cat=n;tier=0;query='';chosen=-1;panel=false;render();tug($('nav .active'));scrollTo(0,0)
}
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X']
const tierLabel=n=>roman[n]+' ['+n+']'
const tierOptions=n=>tiers.slice(1).map(t=>`<option value="${t}" ${t===n?'selected':''}>${tierLabel(t)}</option>`).join('')
function render(){
 resetStamp()
 const dock=$('#stampDock')
 if(dock){dock.hidden=cat!==3;dock.innerHTML=cat===3?stampTools():''}
 stopChest()
 const rail=$('nav')
 if(!rail.innerHTML)rail.innerHTML=[0,1,2,3,7,4,5,6].map(i=>`<button data-tab="${i}" onclick="navigate(${i})"><span class="badgeIcon" aria-hidden="true"></span><b>${tabs[i]}</b></button>`).join('')
 rail.querySelectorAll?.('button').forEach(button=>{
  const selected=Number(button.dataset.tab)===cat
  if(selected&&button.offsetWidth){const transform=getComputedStyle(button).transform;button.dataset.from=transform==="none"?0:100*new DOMMatrixReadOnly(transform).m41/button.offsetWidth}
  button.classList.toggle('active',selected)
  button.setAttribute('aria-pressed',String(selected))
 })
 if(cat===7)return clients()
 if(cat===6)return settings()
 if(cat===2)return warehouse()
 if(cat===3||cat===4)return trades()
 if(cat===5)return ledger()
 left.innerHTML=`<small>Глава ${cat?'II':'I'}　✦　Каталог</small><div class="row"><h1>${tabs[cat]}</h1><button class="red" onclick="edit()">＋ Добавить предмет</button></div>
 <div class="row"><input type="search" placeholder="Поиск по названию или типу…" aria-label="Поиск" value="${esc(query)}" oninput="query=this.value;showCatalog()">
 <button title="Фильтры" aria-label="Фильтры" id="filters" onclick="panel=!panel;showCatalog()"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M2 6h5m5 0h10M2 17h10m5 0h5"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg></button></div><div id="catalogTools"></div><div id="filterBox"></div><div id="entries"></div><figure class="town" role="img" aria-label="Город за рекой"></figure>`
 showCatalog()
}
function showCatalog(){
 catalogTools()
 $('#filters').className=tier||kind||panel?'red':''
 $('#filterBox').innerHTML=panel?`<div class="filters"><label>Тир<select onchange="tier=+this.value||0;showCatalog()"><option>Все</option>${tierOptions(tier)}</select></label>${`<label>${cat?'Вид оружия':'Тип'}<select onchange="kind=this.value;showCatalog()"><option value="">Все</option>${options(cat?db.categories[1]:types,kind)}</select></label>`}<button onclick="tier=0;kind='';showCatalog()">Сбросить</button></div>`:''
 const ids=db.items.map((_,i)=>i).filter(i=>{let x=db.items[i];return x.cat===cat&&(!slotFilter||category(x)===slotFilter)&&(!kind||x.kind===kind)&&(!tier||x.tier===tier)&&(x.name+' '+x.slot+' '+x.kind+' '+category(x)).toLowerCase().includes(query.trim().toLowerCase())})
 visibleIds=sorted(ids)
 if(!ids.includes(chosen))chosen=ids[0]
 $('#entries').innerHTML=ids.map(i=>{
 const x=db.items[i]
 return `<div data-row="${i}" class="entry ${i===chosen?'selected':''}">${reorder?grip(i):""}${picker(i)}<button class="choose" onclick="chosen=${i};showCatalog();if(innerWidth<861)right.scrollIntoView()">
 <span><b>${esc(x.name)}</b><em>${esc(category(x)||x.slot)} · Тир: ${tierLabel(x.tier)}</em></span><strong>${money(total(x))}</strong>›</button>${starButton(x,i)}</div>`
 }).join('')||'<p>Предметов не найдено. Выберите другой тир или добавьте предмет.</p>'
 const x=db.items[chosen]
 right.innerHTML=x?`<div class="row"><small>Тир: ${tierLabel(x.tier)}　✦　${esc(category(x)||x.slot)}${!cat&&x.kind?' · '+esc(x.kind):''}</small><button onclick="edit(chosen)">✎ Изменить</button></div>
 <h2>${esc(x.name)} ${star(x)}</h2>${hero(x)}
 <div class="row"><small>${cat?'Урон':'Защита'}</small><b>Вес <svg width="17" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 8H18L22 22H2Z"/></svg> ${x.weight.toLocaleString('ru')}</b></div>
 ${[x.a,x.b,x.c].map((n,i)=>`<div class="stat">${stats[i]}<b>${n}</b><div><div style="width:${Math.min(100,n/1.6)}%"></div></div></div>`).join('')}
 <h3>Рецепт</h3>${x.parts.map(([id,q])=>`<div class="line">${thumb(id)}${names[id]} × ${q}<span>${money(unit(id)*q)}</span></div>`).join('')||'Нет материалов'}
 <h3>Стоимость</h3>${bill(x)}${x.demo?'<em>Пример · рецепт и цены можно изменить</em>':''}`:'<h2>Нет выбранного предмета</h2>'
}
function thumb(id,pics=db.pics){return '<span class="resource" title="Изображения настраиваются на складе и аукционе">'+(pics[id]?art({pic:pics[id]}):cross)+'</span>'}
function bill(x){return `<div class="line">Материалы<span>${money(cost(x.parts))}</span></div><div class="line">Работа на верстаке<span>${money(x.fee)}</span></div><div class="line sum">Заказчику (+${db.margin}%)<span>${money(total(x))}</span></div>`}
// Preserve SVG as a vector. Use it only as an image source, never as inline HTML.
const imageFormats='image/svg+xml,.svg,image/png,image/webp,image/jpeg,image/avif'
async function readVector(file){
 const url=await new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=reader.onabort=()=>reject(new Error('Ошибка чтения SVG'))
  reader.readAsDataURL(new Blob([file],{type:'image/svg+xml'}))
 })
 await new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve()
  img.onerror=()=>reject(new Error('Ошибка изображения SVG'))
  img.src=url
 })
 return url
}
async function upload(input,done,limit=800){
 const file=input.files[0];if(!file)return
 const save=input.closest('form,article')?.querySelector('.save')||input
 save.pending=(save.pending||0)+1;save.disabled=true
 const vector=/\.svg$/i.test(file.name||'')||/^image\/svg\+xml(?:;|$)/i.test(file.type||'')
 try{
 if(vector){
  const url=await readVector(file)
  await done(url)
  return
 }
 const img=await createImageBitmap(file), canvas=document.createElement('canvas'), scale=Math.min(1,limit/Math.max(img.width,img.height))
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 await done(canvas.toDataURL('image/webp',.94))
 }catch{alert(vector?'Не удалось открыть SVG. Проверьте, что файл открывается в браузере как изображение.':'Не удалось открыть изображение. Поддерживаются SVG, PNG, WebP, JPEG и AVIF.')}
 finally{save.disabled=--save.pending>0;input.value=""}
}
const numeric=(v,attrs='')=>`<input type="number" min="0" max="100000000" required step="0.01" value="${v}" ${attrs}>`
function settings(){
 draft=structuredClone(db)
 left.innerHTML=`<small>Глава VIII　✦　Настройки</small><h1>Аукцион</h1><p>Цена за единицу в грошах. Нажмите на значок, чтобы загрузить изображение, в том числе SVG.</p>
 ${names.map((n,i)=>`${groups[i]?'<h3>'+groups[i]+'</h3>':''}<div class="material"><label class="upload" title="Загрузить изображение"><span>${thumb(i)}</span><input hidden type="file" accept="${imageFormats}" onchange="changePic(this,${i})"></label>${n}${i<25?numeric(db.prices[i],`aria-label="${n}" oninput="draft.prices[${i}]=+this.value;dirty=true;derived()"`):'<b id="v'+i+'"></b>'}</div>`).join('')}`
 right.innerHTML=`<aside><small>Мастерская</small><h2>Цена заказчику</h2><p>Наценка применяется к сумме стоимости материалов и работы на верстаке для всей книги.</p>
 <label class="row">Наценка, % ${numeric(db.margin,'oninput="draft.margin=+this.value;dirty=true"')}</label>
 <h3>Составные рецепты</h3><div id="comp"></div><button class="red save" onclick="saveSettings()">Сохранить настройки</button>
 <h3>Данные книги</h3><em id="stockWarning"></em>${db.items.some(x=>x.real)?'':'<button type="button" onclick="addBascinet()">Добавить бацинет с двумя видами</button>'}<p>${online?'Общий доступ без пароля. Любой посетитель может изменить книгу.':'Сейчас книга хранится в этом браузере. Для общего доступа подключите Supabase по инструкции.'}</p>
 <button onclick="backup()">Скачать копию</button> <button onclick="document.querySelector('#restore').click()">Загрузить копию</button><input hidden id="restore" type="file" accept=".json" onchange="restore(this)">
 </aside>`
 derived()
}
function changePic(input,i){
 const d=draft
 upload(input,url=>{if(d===draft){dirty=true;d.pics[i]=url;input.previousElementSibling.innerHTML=thumb(i,d.pics)}})
}
function derived(){
 $('#comp').innerHTML=recipes.map((r,i)=>{
 const price=money(unit(i+25,draft.prices))
 $('#v'+(i+25)).innerHTML=price
 return `<div class="line"><b>${names[i+25]}</b><span>${price} / шт.</span></div><em>${r.map(([j,q])=>names[j]+' × '+q).join(' + ')} → 2 шт.</em>`
 }).join('')
}
function addBascinet(){
 if(dirty){$('#stockWarning').textContent='Сначала сохраните настройки.';return}
 const item={...structuredClone(bascinet),uid:newId()}
 if(!db.categories[0].includes(category(item)))item.slot='Без категории'
 commit({...db,items:[item,...db.items]},()=>{cat=0;chosen=0;slotFilter='';kind='';tier=0;query=''})
}
function saveSettings(){
 for(const el of document.querySelectorAll('article input[type=number]'))if(!el.reportValidity())return
 commit(draft,()=>alert('Настройки сохранены'))
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='forge.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function check(d){
 const num=n=>Number.isFinite(n)&&n>=0&&n<=1e8
 const pic=s=>typeof s==='string'&&/^data:image\/(webp|png|jpeg|svg\+xml);base64,[a-z0-9+/=]+$/i.test(s)
 if(!num(d.margin)||!Array.isArray(d.prices)||d.prices.length!==25||!d.prices.every(num)||!Object.values(d.pics).every(pic)||!Object.values(d.slotPics??{}).every(pic)||!Array.isArray(d.items)||!d.items.every(x=>
 [0,1].includes(x.cat)&&tiers.includes(x.tier)&&x.tier&&typeof x.name==='string'&&typeof x.slot==='string'&&(!x.pic||pic(x.pic))&&(!x.photo||pic(x.photo))&&[x.a,x.b,x.c,x.weight,x.fee].every(num)&&Array.isArray(x.parts)&&x.parts.every(([id,q])=>Number.isInteger(id)&&names[id]&&num(q)&&q>0)))throw Error('Неверный формат книги')
 return verifyBook(migrate(d))
}
async function restore(el){
 if(!el.files.length)return
 try{const data=check(JSON.parse(await el.files[0].text()))
 if(confirm('Заменить всю книгу данными из файла?'))commit(data)}
 catch{alert('Проверьте файл резервной копии.')}el.value=''
}
function edit(i){
 beginGroups()
 const x=structuredClone(db.items[i]||{name:'',slot:slotFilter,cat,tier:tier||1,a:0,b:0,c:0,weight:0,fee:0,parts:[]})
 dialog.innerHTML=`<form><div class="row"><h2>${i==null?'Новый предмет':'Изменить предмет'}</h2><button type="button" onclick="dialog.close()">✕</button></div>
 <small>SVG · PNG · WebP · JPEG · AVIF</small>
 <div class="portraits">${['pic','photo'].map((key,j)=>`<div><label class="face" for="file-${key}">${j?'Фото':'Рисунок'}<span class="preview" id="view-${key}"></span><input id="file-${key}" type="file" accept="${imageFormats}"><span>Загрузить</span></label><button type="button" id="clear-${key}">Убрать</button></div>`).join('')}</div>
 ${(x.drawing||x.real)?'<label>Рисунок из книги<select id="styleChoice"><option value="">Свой файл</option><option value="engraving">Гравюра</option><option value="miniature">Средневековая миниатюра</option></select></label>':''}

 <div class="itemTitle"> <label>Название<input name="title" required pattern=".*\\S.*" maxlength="90" value="${esc(x.name)}"></label>
 <label class="nobleToggle" title="Знатность"><input type="checkbox" aria-label="Знатность" name="noble" ${x.noble?"checked":""}><span aria-hidden="true"></span></label></div>
 <div id="editSquares">${squares((i==null?slotFilter||(cat?kind:''):category(x)),true)}</div><div id="iconGrid" hidden></div>
 <div class="fields"><label>Категория<select name="slot">${categoryOptions((i==null?slotFilter||(cat?kind:''):category(x)))}</select></label>
 <label>Тир<select name="tier">${tierOptions(x.tier)}</select></label></div>
 ${cat?'':`<label>Тип брони<select name="kind"><option value="">Не указан</option>${options(types,x.kind||kind)}</select></label>`}
 <h3>${cat?'Урон':'Защита'} и вес</h3><div class="fields">${['a','b','c','weight'].map((k,j)=>'<label>'+(stats[j]||'Вес')+numeric(x[k],'name="'+k+'"')+'</label>').join('')}</div>
 <h3>Рецепт</h3><div id="parts"></div><button type="button" id="plus">＋ Материал</button>
 <label class="row">Работа на верстаке ${numeric(x.fee,'name="fee"')}</label><div id="estimate"></div>
 <div class="row">${i==null?'':'<button type="button" id="remove">Удалить</button>'}<button class="red save">Сохранить</button></div></form>`
 const f=$('form')
 f.elements.slot.oninput=()=>{$('#editSquares').innerHTML=squares(f.elements.slot.value,true)}
 const styleChoice=$('#styleChoice')
 for(const key of ['pic','photo']){
  const drawing=key==='pic',input=$('#file-'+key),clear=$('#clear-'+key)
  function preview(){
   const filled=drawing?hasDrawing(x):hasPhoto(x)
   $('#view-'+key).innerHTML=filled?(drawing?art(x):photoArt(x)):art({})
   clear.disabled=!filled||input.disabled
   if(drawing&&styleChoice)styleChoice.value=x.drawing||''
  }
  function replace(url){
   if(drawing){delete x.sketch;delete x.drawing}else delete x.real
   if(url)x[key]=url;else delete x[key]
   preview()
  }
  clear.onclick=()=>replace()
  input.onchange=async()=>{
   input.disabled=clear.disabled=true
   if(drawing&&styleChoice)styleChoice.disabled=true
   await upload(input,replace)
   input.disabled=false
   if(drawing&&styleChoice)styleChoice.disabled=false
   preview()
  }
  if(drawing&&styleChoice)styleChoice.onchange=()=>{x.drawing=styleChoice.value;preview()}
  preview()
 }

 function estimate(){
 x.parts=Array.from(f.querySelectorAll('#parts .row'),r=>[+r.children[0].value,+r.children[1].value])
 x.fee=+f.elements.fee.value;$('#estimate').innerHTML=bill(x)
 }
 function parts(){
 $('#parts').innerHTML=x.parts.map(([id,q])=>`<div class="row"><select aria-label="Материал">${names.map((n,j)=>`<option value="${j}" ${id===j?'selected':''}>${n}</option>`).join('')}</select><input aria-label="Количество" type="number" required min="1" max="100000000" value="${q}"><button type="button" aria-label="Убрать материал">×</button></div>`).join('')
 f.querySelectorAll('#parts button').forEach((b,j)=>b.onclick=()=>{x.parts.splice(j,1);parts()})
 estimate()
 }
 parts();f.oninput=estimate
 $('#plus').onclick=()=>{x.parts.push([25,1]);parts()}
 if(i!=null)$('#remove').onclick=()=>{if(confirm('Удалить «'+x.name+'»?'))commit({...db,items:db.items.filter((_,j)=>j!==i)})}
 f.onsubmit=e=>{
 e.preventDefault();if(f.querySelector('.save').disabled)return;estimate()
 x.noble=f.elements.noble.checked;x.name=f.elements.title.value.trim();x.category=f.elements.slot.value;x.slot=x.category||'Без категории';x.demo=false;x.kind=cat?x.category:f.elements.kind.value;x.uid ||= newId()
 for(const k of ['a','b','c','tier','weight'])x[k]=+f.elements[k].value
 const items=db.items.slice(),index=i??items.length;items[index]=x
 commit(groupBook(items),()=>{slotFilter='';query='';tier=0;kind="";chosen=index})
 }
 dialog.showModal()
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
async function init(){
 try{db=check((online?await api():JSON.parse(storage?.getItem(key)??null))||seed);render()}
 catch(e){left.textContent='Не удалось открыть книгу. '+e.message+' Проверьте настройки и обновите страницу.'}
}

const stamp=()=>new Date().toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
const title=(roman,t)=>`<small>Глава ${roman}　✦　Мастерская</small><h1>${t}</h1>`
const amount=(label,v,cls='')=>`<div class="line ${cls}">${label}<span>${money(v)}</span></div>`
const empty=msg=>`<p class="hint">${msg}</p>`
const statusText={draft:'В работе',done:'Выполнен',void:'Отменён',listed:'В лавке',sold:'Продано'}
function verifyBook(d){
 const safe=n=>Number.isSafeInteger(n)&&n>=0
 const parts=p=>Array.isArray(p)&&p.every(([id,q])=>safe(id)&&id<names.length&&Number.isSafeInteger(q))
 if(!Array.isArray(d.stock)||d.stock.length!==names.length||!d.stock.every(safe)||
 !Array.isArray(d.jobs)||!d.jobs.every(j=>[3,4].includes(j.cat)&&Object.hasOwn(statusText,j.state)&&typeof j.name==='string'&&Array.isArray(j.lines)&&j.lines.length&&j.lines.every(l=>typeof l.name==='string'&&safe(l.qty)&&l.qty>0&&[l.price,l.fee,l.base].every(n=>Number.isFinite(n)&&n>=0)&&parts(l.parts)&&l.parts.every(([,q])=>q>0)))||
 !Array.isArray(d.log)||!d.log.every(e=>Number.isFinite(e.value)&&typeof e.note==='string')||
 !Array.isArray(d.moves)||!d.moves.every(e=>parts(e.changes)&&typeof e.note==='string'))throw Error('Ошибка в данных склада или журнала')
 return d
}
function summary(j){
 let fee=0,base=0,price=0,need=names.map(()=>0)
 for(const l of j.lines){
  fee+=l.qty*l.fee;base+=l.qty*l.base;price+=l.qty*l.price
  for(const [id,q] of l.parts)need[id]+=q*l.qty
 }
 return {fee:round(fee),base:round(base),price:round(price),parts:need.flatMap((q,id)=>q?[[id,q]]:[])}
}
function move(d,changes,note,time,jobNo=null){
 for(const [id,q] of changes){
  if(d.stock[id]+q<0)throw Error('Не хватает ресурса «'+names[id]+'»')
  d.stock[id]+=q
 }
 d.moves.unshift({changes,note,time,jobNo})
}
let freshMove=false
function changesView(m,animate){
 let count=0
 const group=(sign,label)=>{
  const rows=m.changes.filter(([,q])=>q*sign>0)
  if(!rows.length)return ''
  return '<h4>'+label+'</h4>'+rows.map(([id,q])=>
   `<div class="inkRow" style="--delay:${Math.min(12,count++)*210}ms">${thumb(id)}<span>${names[id]}</span><b>${Math.abs(q).toLocaleString('ru')} шт.</b></div>`).join('')
 }
 return `<div class="inkNote ${animate?'writing':''}">${group(1,'Добавлено')}${group(-1,'Списано')}${m.changes.length?'':'Без движения ресурсов'}</div>`
}
function readStock(){
 const values=[],changes=[]
 for(const [id,n] of names.entries()){
  const field=$('#qty'+id)
  const q=field.value===''?0:Number(field.value)
  if(field.validity.badInput||!Number.isSafeInteger(q)||q<0||q>1000000000)return {invalid:field,id}
  values.push(q)
  if(q!==db.stock[id])changes.push([id,q-db.stock[id]])
 }
 return {values,changes}
}
function stockDirty(){
 const {invalid,changes}=readStock()
 dirty=!!invalid||stockChanged||changes.length>0
 $('#stockStatus').textContent=invalid?'Проверьте количество':dirty?'Есть изменения':'Нет изменений'
}
async function saveStock(destination){
 if(busy||$('#saveStockBtn').disabled)return
 const {invalid,id,changes}=readStock()
 const status=$('#stockStatus')
 if(invalid){
  status.textContent=names[id]+' — введите целое число от 0 до 1 000 000 000'
  invalid.focus();return
 }
 if(!changes.length&&!stockChanged){
  dirty=false;status.textContent='Остатки уже сохранены'
  if(destination!=null)navigate(destination,true)
  return
 }
 status.textContent='Сохраняю…'
 const d=structuredClone(db)
 d.pics=stockPics
 if(changes.length)move(d,changes,'Ручная запись',stamp())
 await commit(d,()=>{freshMove=!!changes.length;effect='write'})
 if(db===d){
  if(destination!=null)navigate(destination,true)
  else if(innerWidth<=860)right.scrollIntoView({behavior:'smooth',block:'start'})
 }
}
function warehouse(){
 stockPics=structuredClone(db.pics);stockChanged=false
 const fresh=freshMove;freshMove=false
 left.innerHTML=title('III','Склад')+`<div id="stockForm"><div class="row pinned"><b id="stockStatus" role="status">${fresh?'✓ Записано':'Остаток, шт.'}</b><button type="button" class="red save" id="saveStockBtn">Сохранить</button></div>`+
 names.map((n,i)=>`${groups[i]?'<h3>'+groups[i]+'</h3>':''}<div class="material"><label class="upload stockPic" title="Загрузить изображение · ${n}"><span>${thumb(i)}</span><input type="file" accept="${imageFormats}" aria-label="Изображение · ${n}" onchange="stockImage(this,${i})"></label><label for="qty${i}">${n}</label><input id="qty${i}" type="number" min="0" max="1000000000" step="1" value="${db.stock[i]}"></div>`).join('')+'</div>'
 $('#saveStockBtn').onclick=()=>saveStock()
 $('#stockForm').oninput=stockDirty
 $('#stockForm').onkeydown=e=>{if(e.key==='Enter'&&e.target.type==='number'){e.preventDefault();saveStock()}}
 const temporary=!online&&!storage
 right.innerHTML=`<aside><small>Складская книга</small><h2>Движение ресурсов</h2>
 ${temporary?'<em>Предпросмотр хранит изменения до закрытия. Скачайте копию в настройках.</em>':''}
 <div class="history" aria-live="polite">${db.moves.map((m,i)=>`<details ${i===0||effect==='seal'&&i===sealedMove?'open':''}><summary>${sealMark(m)}${esc(m.note)}<em>${esc(m.time)}</em></summary>${removeBtn("moves",i)}${changesView(m,fresh&&i===0)}${m.changes.length?sealButton(m,'moves',i):''}</details>`).join('')||empty('Введите остатки слева и нажмите «Сохранить». Здесь появится первая запись.')}</div></aside>`
}
function addLog(d,value,note,time,reverse=false,jobNo=null){
 if(value)d.log.unshift({value:round(value),note,time,reverse,jobNo})
}
function applyTrade(d,i,action,time,sign=false){
 const j=d.jobs[i],s=summary(j),note=tradeLabel(j)+' · '+j.name
 const spend=sign=>move(d,s.parts.map(([id,q])=>[id,q*sign]),(sign<0?'Списание ':'Возврат ')+note,time,j.no)
 if(action==='done'&&j.state==='draft'&&j.cat===3){
  if(!j.patron){
   spend(-1);addLog(d,s.price,note,time,false,j.no);addLog(d,-s.fee,'Верстак '+note,time,false,j.no)
  }
  if(j.patron)d.log.unshift(patronEvent(j,time))
  if(j.patron||sign)j.seal=newSeal(time)
 }else if(action==='listed'&&j.state==='draft'&&j.cat===4){
  if(j.take)spend(-1)
  addLog(d,-s.fee,'Верстак · лавка '+note,time,false,j.no)
 }else if(action==='sold'&&j.state==='listed'){
  addLog(d,s.price,'Продажа '+note,time,false,j.no)
 }else if(action==='unsell'&&j.state==='sold'){
  addLog(d,-s.price,'Отмена продажи '+note,time,true,j.no);action='listed'
 }else if(action==='void'&&['done','listed','draft'].includes(j.state)){
  if(j.state==='done'&&j.patron)d.log.unshift(patronEvent(j,time,true))
  if((j.state==='done'&&!j.patron)||(j.state==='listed'&&j.take))spend(1)
  if(j.state==='done'&&!j.patron)addLog(d,-s.price,'Отмена заказа '+note,time,true,j.no)
  if(j.state!=='draft'&&!j.patron)addLog(d,s.fee,'Возврат за верстак '+note,time,true,j.no)
 }else throw Error('Эта операция уже выполнена.')
 if(action==='done')j.completed=time
 if(action==='void'||action==='unsell')delete j.seal
 j.state=action;j.time=time
}
function openJob(i){
 if(dirty){
  dialog.innerHTML='<h2>Оставить правки?</h2><div class="actions"><button onclick="dialog.close()">Остаться</button><button id="leaveJob">Уйти без сохранения</button></div>'
  $('#leaveJob').onclick=()=>{dirty=false;dialog.close();openJob(i)}
  dialog.showModal();return
 }
 active=i;dirty=false
 cart=i<0?{cat,state:'draft',name:'',lines:[],take:false}:structuredClone(db.jobs[i])
 trades()
 if(innerWidth<861)right.scrollIntoView()
}
function trades(){
 stopScales()
 const shop=cat===4
 const ids=db.jobs.map((j,i)=>i).filter(i=>db.jobs[i].cat===cat).reverse()
 if(!cart&&ids.length){active=ids[0];cart=structuredClone(db.jobs[active])}
 left.innerHTML=title(shop?'VI':'IV',tabs[cat])+`<button class="red" onclick="openJob(-1)">＋ ${shop?'Добавить товар':'Добавить заказ'}</button><h3>${shop?'Товары':'Книга заказов'}</h3>`+
 (ids.map((i,pos)=>{
 const j=db.jobs[i]
 return `<div class="tradeRow" data-order="${i}"><button style="--delay:${pos*80}ms" class="ticket ${pos<4?'scribe':''} ${active===i?'picked':''}" onclick="openJob(${i})"><span class="ticketText">${tradeLabel(j)} <span class="ticketRank">${orderStar(j)}</span> · ${esc(j.name||'Без имени')}<em>${statusText[j.state]} · ${esc(j.time)}</em></span>${orderBadges(j)}</button>${removeBtn("jobs",i)}</div>`
 }).join('')||empty(shop?'Запишите готовое изделие и назначьте цену.':'Создайте заказ и выберите предметы из каталога.'))
 left.innerHTML+=`<figure class="scene ${shop?'market':'caravan'}" role="img" aria-label="${shop?'Торговые ряды':'Город и обоз'}"></figure>`
 if(shop){
  const totals=shopTotals(db.jobs)
  left.innerHTML+=shopFigure(totals)
  attachScale(totals)
 }
 if(cart?.state==='draft')refreshNobles(cart)
 if(!cart){right.innerHTML=`<h2>${shop?'Товар для лавки':'Новый заказ'}</h2><p>${shop?'При выставлении товара учитывается стоимость верстака. Выручка попадёт в книгу после продажи.':'Материалы и стоимость появятся здесь после добавления предметов.'}</p>`;return}
 if(cart.state!=='draft'){receipt();return}
 right.innerHTML=`<small>${active<0?'Новая запись':tradeLabel(cart)}</small><h2>${shop?'Товар для лавки':'Состав заказа'}<span id="orderRank"></span></h2>
 ${shop?'':'<div id="orderMarks"></div>'}
 <form id="jobForm">${shop?'<p>Каждая штука получит свой номер и цену. Продать её можно отдельно.</p>':`<label>Заказчик<input maxlength="80" value="${esc(cart.name)}" list="knownClients" oninput="cart.name=this.value;dirty=true"></label>
 <datalist id="knownClients">${customers().map(c=>'<option value="'+esc(c.name)+'"></option>').join('')}</datalist>`}
 <details class="catalogFold" open><summary>Каталог предметов</summary>
 <div class="findBar"><input type="search" id="findItem" aria-label="Поиск по каталогу" placeholder="Название или категория…" autocomplete="off">
 <select id="findTier" aria-label="Тир"><option value="">Все тиры</option>${tierOptions(0)}</select></div>
 <div class="findBar"><select id="findCat" aria-label="Раздел"><option value="">Все разделы</option><option value="0">Броня</option><option value="1">Оружие</option></select>
 <select id="findKind" aria-label="Тип предмета"></select></div>
 <div id="matches"></div></details><div id="added" role="status"></div>
 <div id="basket"></div>
 ${shop?`<label class="take"><input type="checkbox" ${cart.take?'checked':''} onchange="cart.take=this.checked;dirty=true;quote()"> Списать материалы со склада</label>`:''}
 <div id="quote"></div><div class="actions">
 ${shop?'':'<button type="submit" value="draft">Сохранить заказ</button>'}
 <button type="submit" id="finishJob" class="red" value="${shop?'listed':'done'}">${shop?'Выложить в лавку':'Завершить заказ'}</button>
 ${active>=0?'<button type="button" onclick="postTrade(\'void\')">Отменить заказ</button>':''}</div></form>`
 $('#jobForm').onsubmit=e=>{e.preventDefault();postTrade(e.submitter?.value||(shop?'listed':'draft'))}
 const search=$('#findItem')
 search.oninput=showMatches
 search.onkeydown=e=>{
  if(e.key==='Enter'){
   e.preventDefault()
   $('#matches button')?.click()
  }
 }
 $('#findTier').onchange=$('#findKind').onchange=showMatches
 $('#findCat').onchange=changeSection
 changeSection();basket()
}
function changeSection(){
 const catValue=$('#findCat').value
 const list=catValue==='0'?types:catValue==='1'?db.categories[1]:[...types,...db.categories[1]]
 $('#findKind').innerHTML='<option value="">Все типы</option>'+options(list,'')
 showMatches()
}
function findMatches(term='',section='',level='',type=''){
 const norm=t=>String(t||'').toLowerCase().replaceAll('ё','е')
 const words=norm(term).trim().split(/\s+/)
 return db.items.flatMap((x,i)=>{
  const text=norm([x.name,x.slot,x.kind,category(x)].join(' '))
  return (section===''||section==null||x.cat===+section)&&(!level||x.tier===+level)&&(!type||x.kind===type)&&words.every(w=>text.includes(w))?[i]:[]
 })
}
function showMatches(){
 const ids=findMatches($('#findItem').value,$('#findCat').value,$('#findTier').value,$('#findKind').value)
 $('#matches').innerHTML=ids.map(i=>{
  const x=db.items[i]
  return `<button type="button" class="choose result" onclick="addLine(${i})" aria-label="Добавить ${esc(x.name)}"><span class="tile">${art(x)}</span><span>${esc(x.name)} ${star(x)}<em>${esc(x.kind||x.slot)} · ${tierLabel(x.tier)}</em></span><strong>${money(total(x))}</strong><b>＋</b></button>`
 }).join('')||'<em>Нет совпадений. Измените запрос или фильтры.</em>'
 $('#matches').scrollTop=0
}
function addLine(index){
 const x=db.items[index]
 if(!x)return
 const existing=cart.lines.find(l=>l.uid===x.uid&&l.fee===x.fee&&l.base===cost(x.parts)&&JSON.stringify(l.parts)===JSON.stringify(x.parts))
 if(existing){
  if(existing.qty>=10000)return
  existing.qty++
 }else{
  cart.lines.push({noble:!!x.noble,uid:x.uid,name:x.name,qty:1,price:total(x),fee:x.fee,base:cost(x.parts),parts:structuredClone(x.parts),sketch:!!x.sketch})
 }
 dirty=true;basket()
 $('#added').textContent='Добавлено · '+x.name+' × '+(existing?.qty||1)
}
function lineArt(l){
 const x=db.items.find(x=>l.uid?x.uid===l.uid:x.name===l.name)
 return '<span class="tile">'+art(x||l)+'</span>'
}
function lineView(l){
 return `<div class="line ordered">${lineArt(l)}<b>${esc(l.name)} × ${l.qty} ${star(l)}</b><span>${money(l.qty*l.price)}</span></div>`
}
function basket(){
 $('#basket').innerHTML=cart.lines.map((l,i)=>`<div class="basket">${lineArt(l)}<b>${esc(l.name)} ${star(l)}</b>
 <label>Кол-во<input type="number" required min="1" max="10000" value="${l.qty}" oninput="cart.lines[${i}].qty=+this.value;dirty=true;quote()"></label>
 <label>Цена, гр.${numeric(l.price,`oninput="cart.lines[${i}].price=+this.value;dirty=true;quote()"`)}</label>
 <button type="button" aria-label="Убрать предмет" onclick="cart.lines.splice(${i},1);dirty=true;basket()">×</button></div>`).join('')
 $('#added').textContent=''
 quote()
}
function breakdown(j,live){
 const s=summary(j),stock=live&&!j.patron&&(j.cat===3||j.take)
 return '<h3>Материалы</h3>'+ (s.parts.map(([id,q])=>`<div class="line need">${thumb(id)}${names[id]}<span class="${stock&&q>db.stock[id]?'short':''}">${q} шт.${stock?' / есть '+db.stock[id]:''}</span></div>`).join('')||'Нет материалов')+
 amount('Материалы по аукциону',s.base)+amount('Верстак',s.fee)+(j.cat===3?amount('Себестоимость',round(s.base+s.fee)):'')+
 (j.patron?amount('Стоимость заказа',s.price)+(j.state==='void'?'<div class="line sum">Заказ панства отменён</div>':'<div class="line sum paid">Уплачено панством</div>'):amount(j.cat===3?'К оплате':'Цена продажи',s.price,'sum'))
}
function quote(){
 if(cart.cat===3){
  const finish=$('#finishJob')
  if(finish){
   finish.className=cart.patron?'lordFinish':'red'
   finish.textContent=cart.patron?'Завершить заказ, используя материалы панства':'Завершить заказ'
  }
  if($('#orderRank'))$('#orderRank').innerHTML=' '+orderStar(cart)
  if($('#orderMarks'))$('#orderMarks').innerHTML=orderMarks(cart)
  const badge=left.querySelector?.('.tradeRow[data-order="'+active+'"] .ticketData')
  if(badge){
   const rank=badge.parentElement.querySelector('.ticketRank')
   if(rank)rank.innerHTML=orderStar(cart)
   badge.outerHTML=orderBadges(cart)
  }
 }
 const short=!cart.patron&&(cart.cat===3||cart.take)&&summary(cart).parts.some(([id,q])=>db.stock[id]<q)
 $('#quote').innerHTML=cart.lines.length?breakdown(cart,true)+(short?'<p class="short">Недостаточно материалов на складе.</p>':''):''
 for(const b of document.querySelectorAll('#jobForm button[type=submit]'))b.disabled=!cart.lines.length||(short&&b.value!=='draft')
}
function postTrade(action,approved=false,sign=false){
 if(busy||!cart)return
 const d=structuredClone(db),time=stamp(),i=active<0?d.jobs.length:active
 if(cart.state==='draft'&&action!=='void'){
  if(!cart.lines.length)return
  if(action==='listed'&&cart.cat===4&&active===-1){
   let first
   try{first=listSingles(d,cart,time)}catch(err){alert(err.message);return}
   return commit(d,()=>{active=first;cart=structuredClone(d.jobs[first]);effect='write'})
  }
  if(action==='done'&&!cart.name.trim()){
   const field=$('#jobForm input')
   field.setCustomValidity('Введите имя заказчика');field.reportValidity();field.oninput=()=>{field.setCustomValidity('');cart.name=field.value;dirty=true}
   return
  }
  d.jobs[i]={...structuredClone(cart),no:cart.no??d.nextNo++,serial:cart.serial??d.nextSerial[cart.cat]++,name:cart.name.trim()||(cart.cat===3?'':cart.lines[0].name),time}
 }
 if(action!=='draft'){
  if(["void","unsell"].includes(action)&&!approved)return askUndo(action)
  try{applyTrade(d,i,action,time,sign)}catch(e){alert(e.message);return}
 }
 return commit(d,()=>{active=i;cart=structuredClone(d.jobs[i]);effect=action==='done'&&cart.seal?'seal':['void','unsell'].includes(action)?'tear':['done','sold'].includes(action)?'coins':'write'})
}
function receipt(){
 const j=cart
 right.innerHTML=`<small>${tradeLabel(j)} · ${esc(j.time)}</small><h2>${esc(j.name)} ${orderStar(j)}</h2><small>${statusText[j.state]}</small>
 ${j.lines.map(l=>lineView(l)).join('')}
 ${breakdown(j,false)}<em>${j.state==='void'?'Операция отменена':j.patron?'Материалы панства · Склад и баланс без изменений':j.cat===4&&!j.take?'Без списания со склада':'Ресурсы списаны со склада'}</em>
 <div class="actions">
 ${j.state==='listed'?`<button type="button" onclick="editShopPrice()">Изменить цену</button><button class="red" onclick="postTrade('sold')">Продано</button>`:''}
 ${j.state==='sold'?`<button onclick="postTrade('unsell')">Отменить продажу</button>`:''}
 ${['listed','done'].includes(j.state)?`<button onclick="postTrade('void')">${j.cat===3?'Отменить заказ':'Снять с учёта'}</button>`:''}
 </div>${j.cat===3?orderMarks(j):j.state==='sold'?sealButton(j,'jobs',active):''}`
}
function balance(d){
 let income=0,expense=0
 for(const e of d.log){
  if((e.value>0)!==!!e.reverse)income+=e.value
  else expense+=e.value
 }
 return [round(income),round(expense),round(income+expense)]
}
// Non-cash orders are journal events. Link by immutable job number, not display serial.
function patronEvent(j,time,cancelled=false){
 return {jobNo:j.no,patronEvent:cancelled?'void':'done',value:0,time,
  note:tradeLabel(j)+' · '+j.name,patron:structuredClone(j.patron)}
}
function journalMinute(time){
 const m=String(time).match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})\D+(\d{1,2}):(\d{2})/)
 if(!m)return 0
 return Date.UTC(m[3].length===2?2000+Number(m[3]):Number(m[3]),+m[2]-1,+m[1],+m[4],+m[5])
}
function restorePatronEvents(d){
 const seen=new Set(d.log.filter(e=>e.patronEvent).map(e=>e.jobNo+'-'+e.patronEvent))
 const missing=[]
 for(const j of d.jobs){
  if(j.cat!==3||!j.patron||!(j.state==='done'||(j.state==='void'&&j.completed)))continue
  if(!seen.has(j.no+'-done'))missing.push(patronEvent(j,j.completed||j.time))
  if(j.state==='void'&&!seen.has(j.no+'-void'))missing.push(patronEvent(j,j.time,true))
 }
 if(missing.length){
  d.log=missing.reverse().concat(d.log).sort((a,b)=>journalMinute(b.time)-journalMinute(a.time))
 }
}
function journalRow(e,i){
 const props='style="--delay:'+i*90+'ms"'
 const cls='ticket '+(i<5?'scribe':'')
 const text=`<span class="ticketText">${esc(e.note)}<em>${esc(e.time)}</em></span>`
 if(!e.patronEvent)return `<div class="${cls}" ${props}>${text}<strong class="${e.value<0?'short':'gain'}">${e.value>0?'+':''}${money(e.value)}</strong>${removeBtn('log',i)}</div>`
 const cancelled=e.patronEvent==='void'
 return `<div class="${cls} patronEntry" ${props}><button class="choose journalLink" type="button" onclick="visitOrder(${i})" title="Открыть заказ">
  ${stampFace('patron',e.patron,true)}
  <span>${text}<strong class="${cancelled?'cancelNote':'paid'}">${cancelled?'Панский заказ отменён':'Уплачено панством'}</strong></span>
 </button>${removeBtn('log',i)}</div>`
}
function visitOrder(index){
 const id=db.jobs.findIndex(j=>j.no===db.log[index]?.jobNo&&j.cat===3)
 if(id<0||busy)return
 if(dirty){alert('Сначала сохраните ручную запись.');return}
 navigate(3);openJob(id)
}

function ledger(){
 const [income,expense,net]=balance(db)
 left.innerHTML=title('VII','Бухгалтерия')+amount('Доходы',income)+amount('Расходы',expense)+amount('Итого',net,'sum')+
 `<h3>Ручная запись</h3><form id="manual">
 <label>Сумма, гр.<input type="number" name="value" min="-100000000" max="100000000" step="0.01" required></label>
 <label>Описание<input name="note" maxlength="130" required pattern=".*\\S.*"></label>
 <button class="red">Внести запись</button></form>
 <p>Для расходов введите сумму со знаком минус. Покупки сырья записываются вручную. Остатки меняются на вкладке «Склад».</p>`
 left.innerHTML+=mintView(net)
 drawChest(net)
 $('#manual').oninput=()=>{dirty=true}
 $('#manual').onsubmit=e=>{
  e.preventDefault()
  const f=e.target.elements,d=structuredClone(db)
  if(!+f.value.value)return alert('Укажите ненулевую сумму.')
  addLog(d,+f.value.value,f.note.value.trim(),stamp());commit(d,()=>{effect='write'})
 }
 right.innerHTML='<small>Приход и расход</small><h2>Журнал операций</h2>'+
 (db.log.map(journalRow).join('')||empty('Здесь появятся оплаты заказов, работа на верстаке, продажи и ручные записи.'))
}
// Invoke local handlers even when the preview disallows native form submission.
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||button.type!=='submit'||!button.form?.onsubmit)return
 e.preventDefault()
 if(button.form.reportValidity())button.form.onsubmit({preventDefault(){},target:button.form,submitter:button})
})
function askUndo(action){
 const msg=action==='unsell'?'Товар вернётся в лавку. Выручка будет вычтена из доходов.':cart.state==='draft'?'Черновик будет помечен как отменённый.':cart.patron?'Заказ панства будет отменён. Склад и баланс не изменятся.': 'Списанные ресурсы вернутся на склад. В журнале появятся обратные записи.'
 dialog.innerHTML=`<h2>Отменить операцию?</h2><p>${msg}</p><div class="actions"><button onclick="dialog.close()">Назад</button><button class="red" id="confirmUndo">Подтвердить отмену</button></div>`
 $('#confirmUndo').onclick=()=>postTrade(action,true)
 dialog.showModal()
}

function customers(){
 const groups=new Map()
 db.jobs.forEach((j,i)=>{
  if(j.cat!==3||!(j.state==='done'||j.completed)||!j.name.trim())return
  const name=j.name.trim().replace(/\s+/g,' '),key=name.toLocaleLowerCase('ru')
  if(!groups.has(key))groups.set(key,{name,spent:0,count:0,qty:0,orders:[]})
  const c=groups.get(key)
  c.orders.unshift(i)
  if(j.state==='done'){
   c.count++;c.spent=round(c.spent+(j.patron?0:summary(j).price))
   for(const l of j.lines)c.qty+=l.qty
  }
 })
 return [...groups.values()].sort((a,b)=>b.spent-a.spent||a.name.localeCompare(b.name,'ru'))
}
function clients(index=0){
 const people=customers(),c=people[index]
 left.innerHTML=title('V','Заказчики')+(people.map((x,i)=>`<button class="ticket ${i===index?'picked':''}" onclick="clients(${i});if(innerWidth<861)right.scrollIntoView()"><span>${esc(x.name)}<em>Заказов · ${x.count}</em></span><strong>${money(x.spent)}</strong></button>`).join('')||empty('Завершите первый заказ с именем заказчика.'))
 if(!c){right.innerHTML='<h2>История покупок</h2>';return}
 right.innerHTML=`<small>Карточка заказчика</small><h2>${esc(c.name)}</h2>
 <div class="line">Выполнено заказов<span>${c.count}</span></div>
 <div class="line">Куплено предметов<span>${c.qty}</span></div>
 ${amount('Всего потрачено',c.spent,'sum')}
 <div class="actions"><button class="red" id="repeatClient">＋ Новый заказ</button></div><h3>История покупок</h3>`+
 c.orders.map((i,pos)=>{
 const j=db.jobs[i]
 return `<div class="purchase ${pos<4?'scribe':''}" style="--delay:${pos*85}ms"><button class="ticket" onclick="navigate(3);openJob(${i})"><span class="ticketText">${tradeLabel(j)} ${orderStar(j)} · ${statusText[j.state]}<em>${esc(j.completed||j.time)}</em></span>${orderBadges(j)}</button>
 ${j.lines.map(l=>lineView(l)).join('')}</div>`
 }).join('')
 $('#repeatClient').onclick=()=>{navigate(3);openJob(-1);cart.name=c.name;trades()}
}
let effect='',soundOn=storage?.forgeSound!=='off'
const clips={fire:'fire.mp3',coins:'coins.mp3',tear:'tear.mp3',write:'write.mp3',seal:'seal.mp3'}
const sounds={}
function playFx(name){
 if(!soundOn||!window.Audio||!clips[name])return
 try{
 const clip=sounds[name]??=new Audio(clips[name])
 clip.volume={fire:.72,coins:.32,tear:.42,write:.82,seal:.32}[name]
 clip.currentTime=0;clip.play().catch(()=>{})
 }catch{}
}
function soundIcon(){
 const b=$('#sound')
 b.setAttribute('aria-pressed',soundOn)
 b.title=soundOn?'Выключить звук':'Включить звук'
 b.innerHTML=`<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="${soundOn?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M22 9L16 15'}"/></svg>`
}
$('#sound').onclick=()=>{
 soundOn=!soundOn
 try{if(storage)storage.forgeSound=soundOn?'on':'off'}catch{}
 soundIcon()
 if(soundOn)startRoom()
 if(!soundOn)Object.values(sounds).forEach(s=>s.pause())
 else playFx('write')
}
// The edge near the binding stays anchored while the fabric unrolls.
function tug(b){
 if(!b?.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const mobile=innerWidth<=860
 const start=mobile?10:(Number(b.dataset.from)||0);delete b.dataset.from
 const frames=[0,.12,.26,.43,.6,.8,1].map((t,i)=>{
  const wave=[0,1,.76,.38,.15,.04,0][i],upper=[],lower=[]
  for(let x=0;x<=100;x+=5){
   const y=wave*(1-x/100)*Math.sin(x*.082-t*9)*7
   upper.push(x+'% '+(8+y)+'%')
   lower.unshift(x+'% '+(92+y)+'%')
  }
  const shift=[1,.88,.36,.08,-.02,0,0][i]*start
  return {offset:t,clipPath:'polygon('+upper.concat(lower,['8% '+(50-wave*5)+'%']).join(',')+')',
   transform:mobile?'translateY('+shift*.42+'%)':'translateX('+shift+'%)'}
 })
 b.getAnimations().filter(a=>a.id==='pull').forEach(a=>a.cancel())
 b.animate(frames,{id:'pull',duration:780,easing:'linear'})
}
function showEffects(){
 const mode=effect;effect=''
 if(!mode)return
 if(mode==='seal'){
  const stamp=$('.wax.fresh')
  stamp?.scrollIntoView?.({block:'nearest'})
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)playFx('seal')
  else if(stamp?.isConnected)setTimeout(()=>{if(stamp.isConnected)playFx('seal')},830)
  return
 }
 playFx(mode)
 if(mode==='tear')right.querySelector?.('h2')?.classList.add('rip')
 const rows=cat===5?right.querySelectorAll?.('.ticket'):left.querySelectorAll?.('.ticket.picked')
 rows?.[0]?.classList.add('scribe')
 if(cat===3||cat===4)right.querySelectorAll?.('.line')?.forEach((el,i)=>{
  if(i<10){el.style.setProperty('--delay',i*96+'ms');el.classList.add('scribe')}
 })
}

// One reusable K.Z.B die. Only the angle and date belong to a record.
const die=`<svg viewBox="0 0 128 128" role="img" aria-label="Восковая печать K.Z.B">
<circle cx="64" cy="64" r="48" fill="none" stroke="currentColor" stroke-width="3"/>
<circle cx="64" cy="64" r="43" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray=".5 5.1" stroke-linecap="round"/>
<g fill="currentColor" fill-rule="evenodd">
<path d="M64 26l6 8-4 8h-4l-4-8zM53 32q-7 9 9 10l-5-4 1-3zM75 32q7 9-9 10l5-4-1-3zM56 44h16v2H56zM64 101l-4-6 4-8 4 8zM59 92q-12-1-13-9 9 1 13 9M69 92q12-1 13-9-9 1-13 9"/>
<path d="M24 54l6-6 5 4v21l3 3-5 4-7-4 3-3V55l-2-2zm11 8 8-13 5 3-9 10 5 2 2 9 4 2-5 5-5-3-2-11-3-1z"/>
<path d="M47 77l3-3 3 3-3 3zM54 55l4-6 12 1 4-2-1 6-8 9h6l-4 4h-5l-4 7 9-1 4 2 3-2-4 7-12-1-6 2 1-5 8-10h-6l4-4h5l4-7-9 1-3-2-3 3zM73 77l3-3 3 3-3 3z"/>
<path d="M78 53l7-5 4 3 6-3 7 5v6l-6 4 7 4v8l-9 5-7-2-6 2 2-6V55zM89 54v10l7-6-1-4-4-2zM89 66v8l6 2 2-2v-5l-5-5z"/>
</g></svg>`
function sealMark(row){
 if(!row.seal)return ''
 const label='Заверено · '+esc(row.seal.date)
 return `<span class="wax miniSeal" role="img" aria-label="${label}" title="${label}" style="--tilt:${Number(row.seal.angle)||0}deg">${die}</span>`
}
function sealButton(row,group,i){
 if(!row.seal)return `<div class="actions"><button class="sealAction" onclick="certify('${group}',${i})">Поставить печать</button></div>`
 const fresh=effect==='seal'&&(group==='jobs'||i===sealedMove)
 return `<div class="sealed"><div class="sealStage ${fresh?'pouring':''}">${fresh?'<span aria-hidden="true" class="waxDrop"></span><span aria-hidden="true" class="press"><i></i></span>':''}<div class="wax ${fresh?'fresh':''}" style="--tilt:${Number(row.seal.angle)||0}deg">${die}</div></div><em>Заверено · ${esc(row.seal.date)}</em></div>`
}
let sealedMove=-1
function certify(group,i){
 if(busy||db[group][i].seal)return
 if(group==='jobs'&&!['done','sold'].includes(db.jobs[i].state))return
 if(group==='moves'&&dirty){
  $('#stockStatus').textContent='Сначала сохраните остатки'
  return
 }
 const d=structuredClone(db)
 d[group][i].seal={angle:Math.round(Math.random()*34)-17,date:stamp()}
 return commit(d,()=>{
  effect='seal';sealedMove=group==='moves'?i:-1
  if(group==='jobs')cart=structuredClone(d.jobs[i])
 })
}
// The movable chest shares the page with loose coins. Coordinates are logical pixels.
const D=24,MAX_COINS=800,range=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const chest={x:3,y:52}
function denominations(net,limit=MAX_COINS){
 const cents=Math.max(0,Math.round(net*100)),gold=Math.floor(cents/1000000)
 const silver=Math.floor(cents/10000)-10*gold
 const shown=Math.min(limit,gold),count=Math.min(limit,gold+silver)
 return {gold,silver,shown,count,remainder:cents%10000/100,overflow:(gold-shown)*1000+(silver-count+shown)*100}
}
const inBox=(x,y)=>x>=196+chest.x&&x<=568+chest.x&&y>=151+chest.y&&y<=312+chest.y
function confine(p){
 let wall=0
 function axis(k,lo,hi){
  if(p[k]>=lo&&p[k]<=hi)return
  const v='v'+k
  wall=Math.max(wall,Math.abs(p[v]))
  p[k]=range(p[k],lo,hi);p[v]*=-.32
 }
 const x=chest.x,y=chest.y
 if(p.box){axis('x',217+x,544+x);axis('y',190+y,282+y)}
 else{
  axis('x',13,755);axis('y',14,498)
  const a=164+x,b=600+x,c=y-12,d=415+y
  if(p.x>a&&p.x<b&&p.y>c&&p.y<d){
   const m=Math.min(p.x-a,b-p.x,c>=14?p.y-c:Infinity,d<=498?d-p.y:Infinity)
   if(m===d-p.y)axis('y',d,498)
   else if(m===p.y-c)axis('y',14,c)
   else if(m===p.x-a)axis('x',13,a)
   else axis('x',b,755)
  }
 }
 return wall
}
function mintCoin(gold,delay,instant){
 const r=Math.random
 return {gold,sleep:false,rest:0,radius:(gold?8.8:7.7)+r()*2.7,x:chest.x+(instant?341+r()*80:358+r()*48),
 y:chest.y+(instant?226+r()*24:232+r()*14),box:true,z:instant?20+r()*130:510+r()*155,
 vx:instant?0:r()*72-36,vy:instant?0:r()*42-21,vz:instant?0:-105,delay,spin:r()*6,twirl:r()*14-7,tilt:r()*3,tip:0,side:r()<.5?0:1,held:false}
}
function reconcile(list,plan,instant=false,exit=null){
 let gold=plan.shown,silver=plan.count-plan.shown,removed=0
 for(let i=list.length-1;i>=0;i--){
  const p=list[i]
  if(p.gold?gold>0:silver>0){if(p.gold)gold--;else silver--}
  else{if(exit)exit(p,removed);list.splice(i,1);removed++}
 }
 if(removed)for(const p of list)if(p.box){p.sleep=false;p.rest=0}
 const add=gold+silver
 for(let i=0;i<add;i++){
  const goldCoin=Math.random()*(gold+silver)<gold
  if(goldCoin)gold--;else silver--
  list.push(mintCoin(goldCoin,instant?0:i*Math.min(.054,1.92/add),instant))
 }
 return removed
}
function shiftChest(list,x,y){
 const dx=range(x,-135,127)-chest.x,dy=range(y,6,99)-chest.y
 chest.x+=dx;chest.y+=dy
 for(const p of list){
  if(p.box){
   const slip=.12+Math.random()*.23
   p.x+=dx*(1-slip);p.y+=dy*(1-slip)
   p.vx=range(p.vx-dx*slip*14,-270,270);p.vy=range(p.vy-dy*slip*14,-220,220)
   p.vz=Math.max(p.vz,Math.min(135,Math.hypot(dx,dy)*slip*9))
   p.sleep=false;p.rest=0;p.twirl+=slip*dx*.07;confine(p)
  }
  else if(confine(p)||p.sleep){p.sleep=false;p.rest=0}
 }
}
function pile(){
 const head=new Int16Array(42*30),next=new Int16Array(MAX_COINS)
 return function advance(list,dt,hit){
  let metal=0,wood=0,active=false
  for(const p of list){
   if(p.held||p.sleep)continue
   if(p.delay>0){p.delay-=dt;active=true;continue}
   if(p.box&&p.z<230&&p.z>1){
    p.vx+=(chest.x+381-p.x)*dt*7
    p.vy+=(chest.y+239-p.y)*dt*9
   }
   p.vz-=2860*dt;p.vx*=.993;p.vy*=.993
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
   p.spin+=p.twirl*dt;p.tilt+=p.twirl*dt*1.5
   if(p.z<=0){
    if(p.vz<-130)wood=Math.max(wood,-p.vz)
    p.z=0;p.vz=p.vz<-90?-p.vz*.22:0
    p.vx*=.69;p.vy*=.69;p.twirl*=.86;p.tilt*=.73;p.tip*=.83
   }
   wood=Math.max(wood,confine(p))
  }
  for(let pass=0;pass<2;pass++){
   head.fill(-1)
   for(let i=0;i<list.length;i++){
    const a=list[i]
    if(a.held||!a.sleep)continue
    const cell=(Math.floor(a.y/D)+1)*42+1+Math.floor(a.x/D)
    next[i]=head[cell];head[cell]=i
   }
   for(let i=0;i<list.length;i++){
    const a=list[i]
    if(a.held||a.sleep||a.delay>0)continue
    const cell=(Math.floor(a.y/D)+1)*42+1+Math.floor(a.x/D)
    for(let row=cell-42;row<=cell+42;row+=42)for(let k=row-1;k<=row+1;k++){
     for(let j=head[k];j!==-1;j=next[j]){
      const b=list[j],dz=a.z-b.z
      if(Math.abs(dz)>=D)continue
      const dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+dz*dz
      if(d2>=(a.radius+b.radius)**2||a.sleep&&b.sleep)continue
      const d=Math.sqrt(d2)||.001,nx=dx/d,ny=dy/d,nz=dz/d
      const correction=(a.radius+b.radius-d)*.46
      const lockA=a.sleep,lockB=b.sleep
      const shear=Math.abs(nz)>.48 ? .32 : 1
      if(!lockA){a.x+=correction*nx*shear;a.y+=correction*ny*shear;a.z+=correction*nz}
      if(!lockB){b.x-=correction*nx*shear;b.y-=correction*ny*shear;b.z-=correction*nz}
      const closing=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz
      if(closing>0){
       if(closing>330&&Math.abs(nz)<.8){b.wake=true}
       metal=Math.max(metal,closing)
       const impulse=closing*(closing>125 ? .58 : .48)
       const ix=impulse*nx*.29,iy=impulse*ny*.29,iz=impulse*nz
       if(!a.sleep){a.vx+=ix;a.vy+=iy;a.vz+=iz}
       if(!b.sleep){b.vx-=ix;b.vy-=iy;b.vz-=iz}
       if(closing>85){const kick=range((nx-ny)*closing*.008,-5,5);a.twirl+=kick;b.twirl-=kick}
      }
      if(Math.abs(nz)>.35){
       const top=nz>0?a:b
       top.tilt*=.78;top.twirl*=.87
       top.tip=top.tip*.87+.13*nx*nz*.65
       top.vx*=.55;top.vy*=.55
      }
     }
    }
    next[i]=head[cell];head[cell]=i
   }
   for(const p of list)if(!p.held&&p.delay<=0){if(p.wake){p.sleep=false;p.rest=0;p.wake=false}if(p.sleep)continue;confine(p);if(p.z<0){p.z=0;p.vz=Math.max(p.vz,0)}}
  }
  for(const p of list)if(!p.held&&!p.sleep&&p.delay<=0){
   if(Math.abs(p.vx)+Math.abs(p.vy)<35&&Math.abs(p.vz)<75&&p.z<250)p.rest++
   else p.rest=0
   if(p.rest>14){p.sleep=true;p.vx=p.vy=p.vz=p.twirl=p.tilt=0}
   else active=true
  }
  if(hit){if(metal>145)hit(metal,true);else if(wood>130)hit(wood,false)}
  return active
 }
}
let stopVault=null,vault=[],audioRoom=null,coinSprites=[],flatSprites=[],loadingFace=false,ringBuffer=null
function stopChest(){stopScales();if(stopVault){stopVault();stopVault=null}}
function startRoom(){
 if(!soundOn)return
 try{
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  if(!audioRoom){
   audioRoom=new Context()
   const bytes=Uint8Array.from(atob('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/JINX4DK7Ji4Sj7mXR6AkI11vMulYnGROb61etvHQlCMfVxcSi1sC61c+UxOu7rV+/F31W2sdH0Ji617Q5A2jqlJpiIJkfQrausreaXe0utpyIJ9Y6VMnIkk1gkiS6dCUfHRkfVTCEIwlHxVEV1p70xBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+6TEjIPcoezkB72TwAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU='),c=>c.charCodeAt(0))
   audioRoom.decodeAudioData(bytes.buffer).then(b=>ringBuffer=b).catch(()=>{})
  }
  if(audioRoom.state==='suspended')audioRoom.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('pointerdown',()=>{if(cat===5||cat===4)startRoom()})
let lastChink=-1,lastSample=-1
const strikes=[[.404,.294,1],[.731,.33,1.55],[2.419,.237,1.75],[2.693,.39,1.65]]
function chink(force,metal){
 const a=audioRoom
 if(!soundOn||!a||!ringBuffer||a.state!=='running'||document.hidden)return
 const t=a.currentTime
 if(t-lastChink<(metal ? .049 : .095))return
 lastChink=t
 lastSample=(lastSample+1+Math.floor(Math.random()*3))%4
 const [at,len,gain]=strikes[lastSample]
 const node=a.createBufferSource(),amp=a.createGain()
 node.buffer=ringBuffer
 const speed=.95+Math.random()*.21
 node.playbackRate.value=speed
 amp.gain.setValueAtTime(gain*(metal ? .49 : .25)*range(force/720,.23,1),t)
 amp.gain.setTargetAtTime(.0001,t+len/speed-.048,.012)
 node.connect(amp);amp.connect(a.destination)
 node.start(t,at,len)
}
function makeSprites(face){
 for(let k=0;k<32;k++){
  const tile=document.createElement('canvas');tile.width=tile.height=72
  const c=tile.getContext('2d')
  c.save();c.translate(36,36)
  const gilded=k>=16
  c.beginPath()
  for(let j=0;j<36;j++){
   const a=Math.PI*j/18,rad=32+1.3*Math.sin(a*3+k)+.9*Math.sin(a*5-k)+1.6*Math.sin(j*19+k*7)
   const x=rad*Math.cos(a),y=rad*Math.sin(a)*(.97+.03*Math.sin(k))
   if(j)c.lineTo(x,y);else c.moveTo(x,y)
  }
  c.closePath();c.clip()
  c.fillStyle='#c5b9a0';c.fillRect(-36,-36,72,72)
  c.rotate(k*1.73);c.imageSmoothingQuality='high'
  if(face)c.drawImage(face,k%2?255:2,1,244,244,-35,-35,70,70)
  else{c.fillStyle='#665545';c.fillRect(-4,-24,8,48);c.fillRect(-24,-4,48,8)}
  c.rotate(-k*1.73)
  const wash=c.createLinearGradient(-26,-28,22,34)
  wash.addColorStop(0,'#fff3d876');wash.addColorStop(.36,'#fffbea0d');wash.addColorStop(1,'#2e180c70')
  c.fillStyle=wash;c.fillRect(-36,-36,72,72)
  c.lineWidth=3;c.strokeStyle=gilded?'#ffe87acc':'#fff0cfab';c.stroke()
  c.restore()
  if(gilded){
   const pixels=c.getImageData(0,0,72,72),d=pixels.data
   for(let i=0;i<d.length;i+=4){
    const l=d[i]/255
    d[i]=Math.min(255,48+282*l);d[i+1]=12+201*l;d[i+2]=7+88*l*l
   }
   c.putImageData(pixels,0,0)
  }
  coinSprites[k]=tile
  const flat=document.createElement('canvas');flat.width=56;flat.height=52
  const fc=flat.getContext('2d')
  fc.fillStyle='#12070092';fc.beginPath();fc.ellipse(30,30,24,19,0,0,7);fc.fill()
  fc.drawImage(tile,4,5,44,37);fc.fillStyle='#25150675';fc.beginPath();fc.ellipse(26,25,20,16,0,0,7);fc.fill()
  fc.imageSmoothingQuality='high';fc.drawImage(tile,4,2,44,37)
  flatSprites[k]=flat
 }
}
let previousNet=null
function mintView(net){
 return `<figure class="treasury">
 <div class="counting"><canvas width="768" height="512" aria-label="Перемещайте сундук за углы, а монеты по странице."></canvas></div>
 <figcaption><span data-task role="status"></span></figcaption>
 <footer class="coinControls">
 <button type="button" class="picker" data-tool="grab" aria-pressed="true">Взять</button>
 <button type="button" class="picker" data-tool="push" aria-pressed="false">Сдвинуть</button>
 <button type="button" class="picker" data-action="pour">Ссыпать</button>
 <button type="button" class="picker" data-action="zoom">Развернуть</button>
 </footer>
 <small data-tip>Потяните сундук за угол. Гроши можно перекладывать на страницу.</small>
 <small>Баланс · ${money(net)}</small></figure>`
}
// Clip the existing artwork to the iron fittings, lid, feet and clasp.
const contour='M178 38 Q179 12 200 12 H368 Q373 1 386 1 Q398 1 402 12 H565 Q585 12 586 38 L569 140 Q568 151 557 151 H510 V155 H558 Q566 156 567 164 L572 299 L568 365 H565 L563 390 H538 L537 365 H402 V384 L385 400 Q371 402 367 385 V365 H220 L216 390 H196 L194 365 H191 L189 302 L194 164 Q194 155 203 155 H253 V151 H201 Q192 149 191 138 Z'
let cutout=null
function trimChest(img){
 const sheet=document.createElement('canvas')
 sheet.width=832;sheet.height=810
 const c=sheet.getContext('2d')
 c.scale(2,2);c.translate(-175,0);c.clip(new Path2D(contour))
 c.drawImage(img,0,0,768,512)
 return sheet
}
function drawChest(net){
 const canvas=$('.treasury canvas')
 if(!canvas?.getContext)return
 startRoom()
 const ctx=canvas.getContext('2d'),fig=canvas.closest('figure'),host=fig.parentNode
 const ui=selector=>fig.querySelector(selector)
 const task=ui('[data-task]'),tip=ui('[data-tip]')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame=0,lastT=0,owed=0,remaining=0,quiet=0,closed=false,pointer=null,held=null,tool='grab',modal=null
 const list=vault,step=pile(),plan=denominations(net),n=plan.count,old=list.length
 const ember=document.createElement('canvas')
 ember.width=ember.height=48
 const fire=ember.getContext('2d'),glow=fire.createRadialGradient(24,24,0,24,24,24)
 glow.addColorStop(0,'#ffe499');glow.addColorStop(.28,'#ff9029cc');glow.addColorStop(.52,'#d5461299');glow.addColorStop(1,'#ab1b0000')
 fire.fillStyle=glow;fire.fillRect(0,0,48,48)
 const leaving=[],debit=previousNet!==null&&net<previousNet
 previousNet=net
 let elapsed=0
 function eject(p,i){
  leaving.push({x:p.x,y:p.screen??p.y,side:p.side,gold:p.gold,
   delay:Math.min(.54,.027*i)+Math.random()*.085,drift:(p.x<chest.x+380?-1:1)*(70+Math.random()*145),
   jump:85+Math.random()*80,spin:Math.random()*8})
 }
 const removed=reconcile(list,plan,reduce,(!reduce&&debit)?eject:null)
 if(removed)chink(550,true)
 function update(){
  task.textContent=plan.overflow?'Часть монет скрыта из-за лимита':!n?'Сундук пуст':''
  ui('[data-action="pour"]').disabled=!n
 }
 function outgoing(){
  if(elapsed>1.59)leaving.length=0
  if(!leaving.length)return
  for(const q of leaving){
   const t=(elapsed-q.delay)/.93
   if(t>=1)continue
   const u=Math.max(0,t),x=q.x+u*q.drift,y=q.y+(524-q.y)*u*u*u-4*q.jump*u*(1-u)
   const k=range((u-.62)/.38,0,1),r=11*(1-k*.7)
   ctx.save();ctx.translate(x,y);ctx.rotate(u*q.spin)
   ctx.globalAlpha=1-k;const ry=r*(.18+.82*Math.abs(Math.cos(12*u)))
   ctx.drawImage(coinSprites[(q.gold?16:0)+q.side],-r,-ry,2*r,ry*2)
   if(k>0){
    ctx.globalAlpha=Math.sin(k*Math.PI)
    ctx.globalCompositeOperation='lighter'
    ctx.drawImage(ember,-r*1.85,-r*1.85,r*3.7,r*3.7)
    for(let j=0;j<8;j++){
     ctx.fillStyle=j%2?'#ff5620':'#ffd779'
     ctx.fillRect(Math.cos(j*2.4)*k*32,Math.sin(j*2.4)*k*32,2,3)
    }
   }
   ctx.restore()
  }
 }
 function resize(){
  const w=Math.min(1536,Math.max(768,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1))))
  canvas.width=w;canvas.height=Math.round(w*2/3);ctx.setTransform(w/768,0,0,canvas.height/512,0,0);paint()
 }
 const order=[]
 function paint(){
  ctx.clearRect(0,0,768,512)
  if(cutout)ctx.drawImage(cutout,chest.x+175,chest.y,416,405)
  order.length=0
  for(const p of list)if(p.delay<=0&&!p.held)order.push(p)
  order.sort((a,b)=>a.z-b.z||a.y-b.y)
  if(held)order.push(held)
  for(const p of order){
   const h=p.held?42:Math.min(132,p.z<166?p.z*.48:79.68+(p.z-166)*.12)
   const x=p.x,y=p.held?p.y:p.y-h
   const flat=Math.max(.14,Math.abs(Math.cos(p.tilt+p.tip))*.85)
   const r=p.held?13:p.radius+1
   p.screen=y
   const id=(Math.round(p.spin*1.7)&14)+p.side+(p.gold?16:0)
   if(!p.held&&Math.abs(p.tilt)<.24&&p.z<110){
    const k=r/22
    ctx.drawImage(flatSprites[id],x-26*k,y-21*k,56*k,52*k)
    continue
   }
   ctx.fillStyle=h>30?'#1607003a':'#140703a0'
   ctx.beginPath();ctx.ellipse(x+1.7+Math.min(5,h*.12),p.held?y+12:y+3+Math.min(h*.6,30),r+1,8.9,0,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#58412d';ctx.beginPath();ctx.ellipse(x,y+1.5,r,r*flat,0,0,Math.PI*2);ctx.fill()
   ctx.drawImage(coinSprites[id],x-r,y-r*flat,r*2,r*2*flat)
  }
  outgoing()
 }
 function settle(){
  for(const p of list)if(!p.held){
   p.vx=p.vy=p.vz=p.tilt=p.twirl=0
   if(p.z<1)p.z=0
  }
 }
 function tick(t){
  frame=0
  if(closed||document.hidden)return
  owed+=Math.min(.045,(t-lastT)/1000)
  lastT=t
  while(owed>=1/90&&remaining>0){
   elapsed+=1/90
   let force=0,hard=false
   const active=step(list,1/90,(v,m)=>{force=v;hard=m})
   if(force)chink(force,hard)
   quiet=active?0:quiet+1;remaining--;owed-=1/90
   if(quiet>21&&(!leaving.length||elapsed>1.6))remaining=0
   if(leaving.length&&elapsed<=1.6)remaining=Math.max(remaining,2)
  }
  if(!remaining)settle()
  paint()
  if(remaining)frame=requestAnimationFrame(tick)
 }
 function wake(steps=115){
  remaining=Math.max(remaining,steps);quiet=0
  if(!frame&&!document.hidden&&!closed){lastT=performance.now();owed=0;frame=requestAnimationFrame(tick)}
 }
 function locationOf(e){
  const r=canvas.getBoundingClientRect()
  return {x:range(768*(e.clientX-r.left)/r.width,12,756),y:range(512*(e.clientY-r.top)/r.height,12,500)}
 }
 function corner(pos){
  const x=pos.x-chest.x,y=pos.y-chest.y
  return (Math.abs(x-199)<35||Math.abs(x-566)<35)&&[29,153,304,376].some(v=>Math.abs(y-v)<32)
 }
 function nearby(pos,touch){
  let best=null,min=touch?30:15
  for(let i=order.length-1;i>=0;i--){
   const p=order[i],d=Math.hypot(p.x-pos.x,p.screen-pos.y)
   if(d<min){min=d;best=p;if(d<10)break}
  }
  return best
 }
 function push(pos,dx,dy){
  const len=Math.hypot(dx,dy)||1
  for(const p of list){
   if(p.delay>0||p.held)continue
   const x=p.x-pos.x,y=p.screen-pos.y,d=Math.hypot(x,y)
   if(d>=48)continue
   const force=Math.min(230,len*25)*(1-d/48)
   p.sleep=false;p.rest=0
   p.vx=range(p.vx+(dx/len+x/48)*force,-285,285)
   p.vy=range(p.vy+(dy/len+y/48)*force,-285,285)
   p.vz=Math.max(p.vz,force*.72);p.twirl+=force*.012
  }
 }
 canvas.onpointerdown=e=>{
  if(pointer||e.button!==0)return
  e.preventDefault();startRoom()
  const pos=locationOf(e)
  pointer={...pos,sx:pos.x,sy:pos.y,id:e.pointerId,t:e.timeStamp,vx:0,vy:0}
  canvas.setPointerCapture(e.pointerId)
  if(corner(pos))pointer.chest=true
  else if(tool==='grab'&&!e.shiftKey)held=nearby(pos,e.pointerType!=='mouse')
  if(held)tip.textContent='Отпустите монету над сундуком или страницей.'
  if(held){
   pointer.origin={x:held.x,y:held.y,z:held.z}
   for(const q of list)if(Math.hypot(q.x-held.x,q.y-held.y)<38){q.sleep=false;q.rest=0}
   held.held=true;held.x=pos.x;held.y=pos.y;held.tilt=0
  }
  canvas.classList.add('holding');paint();wake()
 }
 canvas.onpointermove=e=>{
  if(!pointer){canvas.style.cursor=corner(locationOf(e))?'move':tool==='grab'?'grab':'pointer';return}
  if(e.pointerId!==pointer.id)return
  const pos=locationOf(e),dx=pos.x-pointer.x,dy=pos.y-pointer.y,dt=Math.max(9,e.timeStamp-pointer.t)
  if(pointer.chest){shiftChest(list,chest.x+dx,chest.y+dy);if(list.length&&Math.hypot(dx,dy)>6)chink(260,true)}
  else if(held){held.x=pos.x;held.y=pos.y;held.spin+=dx*.02;held.tilt=range(dx/75,-.5,.5)}
  else push(pos,dx,dy)
  Object.assign(pointer,pos,{t:e.timeStamp,vx:dx*1000/dt,vy:dy*1000/dt})
  wake()
 }
 function release(e){
  if(!pointer||e.pointerId!==pointer.id)return
  if(held){
   const p=held
   if(e.type!=='pointerup')Object.assign(p,pointer.origin)
   else{
    const pos=locationOf(e)
    if(Math.hypot(pos.x-pointer.sx,pos.y-pointer.sy)<6){
     pos.x=p.box?(chest.x>0?88:677):chest.x+310+Math.random()*140
     pos.y=p.box?220+Math.random()*185:chest.y+220+Math.random()*30
    }
    p.x=pos.x;p.y=pos.y;p.box=inBox(pos.x,pos.y);p.z=155
    const flick=e.timeStamp-pointer.t<74 ? .18 : 0
    p.vx=range(pointer.vx*flick,-180,180);p.vy=range(pointer.vy*flick,-180,180);p.vz=5
    p.twirl=p.vx*.044;confine(p)
   }
   p.held=false;p.sleep=false;p.rest=0;held=null
  }
  canvas.classList.remove('holding');pointer=null
  tip.textContent='Сундук можно двигать за угол. Монеты переносятся нажатием или перетаскиванием.'
  update();wake()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 function pour(){
  if(pointer)return
  list.length=0;reconcile(list,plan,reduce)
  update();wake(340)
 }
 ui('[data-action="pour"]').onclick=pour
 for(const b of fig.querySelectorAll('[data-tool]'))b.onclick=()=>{
  tool=b.dataset.tool
  for(const opt of fig.querySelectorAll('[data-tool]'))opt.setAttribute('aria-pressed',String(b===opt))
  tip.textContent=tool==='grab'?'Тяните монету или нажмите для переноса.':'Проведите по россыпи, чтобы сдвинуть гроши.'
  canvas.style.cursor=tool==='push'?'move':'grab'
 }
 const zoom=ui('[data-action="zoom"]')
 function shrink(){
  if(!modal)return
  const old=modal;modal=null;old.onclose=null
  host.append(fig);old.close();old.remove()
  zoom.textContent='Развернуть';resize()
 }
 zoom.onclick=()=>{
  if(modal)return shrink()
  modal=document.createElement('dialog');modal.className='countRoom'
  document.body.append(modal);modal.append(fig);modal.onclose=shrink;modal.showModal()
  zoom.textContent='Свернуть';resize()
 }
 function visibility(){
  if(document.hidden){cancelAnimationFrame(frame);frame=0}
  else if(remaining)wake(remaining)
 }
 document.addEventListener('visibilitychange',visibility)
 stopVault=()=>{
  closed=true;cancelAnimationFrame(frame)
  if(pointer)release({pointerId:pointer.id,type:'cancel'})
  if(modal)shrink()
  document.removeEventListener('visibilitychange',visibility)
  if(observer)observer.disconnect()
 }
 if(!cutout){
  const artwork=new Image()
  artwork.onload=()=>{cutout=trimChest(artwork);if(!closed)paint()}
  artwork.src=getComputedStyle(canvas).getPropertyValue('--chest').trim().replace(/^url\(["']?|["']?\)$/g,'')
 }
 if(!coinSprites.length)makeSprites()
 if(!loadingFace){
  loadingFace=new Image()
  loadingFace.onload=()=>{makeSprites(loadingFace);if(!closed)paint()}
  loadingFace.src=getComputedStyle(canvas).getPropertyValue('--face').trim().replace(/^url\(["']?|["']?\)$/g,'')
 }
 const observer=window.ResizeObserver?new ResizeObserver(resize):null
 observer?.observe(canvas)
 update();resize()
 if(reduce&&(n!==old||removed)){
  for(let i=0;i<95;i++)step(list,1/90)
  settle();paint()
 }else if(n||old)wake(310)
}
// The shop comparison uses recipe snapshots. It never posts entries to the ledger.
let clearScale=null,scaleMemory=null
function stopScales(){if(clearScale){clearScale();clearScale=null}}
function shopTotals(jobs){
 let cost=0,sales=0
 for(const j of jobs)if(j.cat===4&&['listed','sold'].includes(j.state)){
  const s=summary(j)
  cost+=s.base+s.fee
  if(j.state==='sold')sales+=s.price
 }
 return [round(cost),round(sales)]
}
function panPlans(values){
 const requested=values.map(n=>denominations(n,Infinity).count)
 const all=requested[0]+requested[1]
 let left=requested[0]
 if(all>MAX_COINS)left=range(Math.round(MAX_COINS*left/all),requested[0]?1:0,MAX_COINS-(requested[1]?1:0))
 return [denominations(values[0],left),denominations(values[1],MAX_COINS-left)]
}
function shopFigure(values){
 return `<figure class="treasury scales"><div class="scaleTotals">
 <div>Расходы<b>${money(values[0])}</b></div><div>Доходы<b>${money(values[1])}</b></div></div>
 <canvas width="768" height="580" aria-label="Весы лавки. Потяните за край чаши или перенесите монету."></canvas>
 <footer class="coinControls"><button type="button" class="picker" data-reset>Ссыпать обратно</button><button type="button" class="picker" data-zoom>Развернуть</button></footer>
 <small>Потяните чашу вбок, чтобы просыпать монеты.</small>
 <small>Слева — материалы и верстак, справа — продажи.</small></figure>`
}
// Draw the suspension in brass, with each pan hanging vertically from a rotating beam.
function brassArt(c){
 const tau=Math.PI*2
 function grad(x,y,X,Y,colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 const brass=['#4d311c','#bd8744','#fff2b1','#a96c2c','#543316']
 const metal=['#422c20','#805934','#e6bf81','#f8dda8','#a57b4a','#61442d','#be945d','#50331f']
 function oval(x,y,w,h,fill,stroke,width=1.6){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function path(d,fill,stroke,w=1.5){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
 }
 function joint(x,y,r){
  oval(x,y,r,r,grad(x-r,y-r,x+r,y+r,brass),'#331d0e')
  oval(x,y,r*.48,r*.48,'#5b3b20','#d9a968')
  oval(x-1,y-1,r*.19,r*.19,'#f9dc99')
 }
 function chain(x,y,X,Y){
  c.save();c.translate(x,y);c.rotate(-Math.atan2(X-x,Y-y))
  const len=Math.hypot(X-x,Y-y),n=Math.max(1,Math.round(len/8.4)),dy=len/n
  const shine=grad(-4,0,4,0,brass)
  for(let i=0;i<n;i++){
   const w=i%2?1.85:3.8
   oval(0,dy*(i+.5),w,dy*.73,null,'#392014',3.4)
   oval(0,dy*(i+.5),w,dy*.73,null,shine,2.2)
  }
  c.restore()
 }
 function beam(a){
  c.save();c.translate(384,131)
  path('M-8 -119Q-18 -105 0 -96Q15 -98 7 -115L3 -111Q7 -101 0 -103Q-9 -107 -4 -118Z',grad(-10,0,10,0,metal),'#53321c')
  chain(0,-99,0,-57)
  path('M-9 -57L-4 -67H4L9 -57L5 0H-5Z',grad(-9,0,9,0,brass),'#603b1c')
  c.rotate(a)
  path('M-2 1L-2 -68L0 -88L3 -66L3 1Z',grad(-3,0,3,0,brass),'#593720')
  path('M-220 -3Q-86 -6 -23 -9L0 -12L23 -9Q86 -6 220 -3V4Q57 7 0 12Q-57 7 -220 4Z',grad(0,-9,0,10,metal),'#42261a',2)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   path('M26 0Q46 -9 58 0Q47 6 43 0Q51 -4 52 0M58 0L123 0M129 0L180 0',null,'#67401e',1.6)
   for(const x of [22,125,201,208])path('M'+x+' -6v12',null,'#54321c',4)
   for(const x of [21,124,200,207])path('M'+x+' -5v10',null,'#ebcb8a',1.7)
   joint(217,0,7)
   c.restore()
  }
  joint(0,0,14)
  c.restore()
 }
 function bowl(p,front){
  const {x,y,tilt}=p
  c.save();c.translate(x,y)
  const ax=0,ay=-144
  const rig=(u,v)=>chain(ax,ay,u*Math.cos(tilt)-v*Math.sin(tilt),u*Math.sin(tilt)+v*Math.cos(tilt))
  if(!front){
   chain(0,-246,0,-147)
   oval(0,-144,8,10,null,'#48301c',5);oval(0,-144,8,10,null,'#ca9959',2.8)
   rig(-107,0);rig(107,0)
   c.rotate(tilt)
   oval(0,0,114,30,grad(0,-29,0,27,['#c09761','#50351e','#301e15','#866236']),'#341f14',4)
   oval(0,0,114,30,null,'#e4bf85',2)
   oval(0,0,108,26,null,'#936536',2)
  }else{
   c.save();c.rotate(tilt)
   path('M-114 0C-108 85 108 85 114 0C102 38 -102 38 -114 0Z',grad(-115,0,115,0,metal),'#40271a',2.5)
   path('M-105 20Q0 77 105 20M-87 37Q0 78 87 37',null,'#4d301fab',2)
   for(let i=-10;i<=10;i++){
    const h=1-i*i/145
    oval(i*9.9,33*Math.sqrt(h)+6,1.9,2.2,'#774421','#f5d69a',.9)
   }
   path('M-114 0C-105 40 105 40 114 0',null,'#432816',6)
   path('M-114 -1C-105 39 105 39 114 -1',null,'#ffdc96',2.8)
   joint(-107,0,5);joint(107,0,5);joint(-30,28,6)
   c.restore()
   rig(-30,28)
  }
  c.restore()
 }
 return {beam,bowl}
}
function attachScale(values){
 const cv=$('.scales canvas')
 if(!cv?.getContext)return
 const fig=cv.closest('figure'),home=fig.parentNode,c=cv.getContext('2d')
 const reset=fig.querySelector('[data-reset]'),zoom=fig.querySelector('[data-zoom]')
 const plans=panPlans(values),art=brassArt(c),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let items=[],pans=[{tilt:0},{tilt:0}],a=0,speed=0,drag=null,raf=0,then=0,time=0,end=0,closed=false,modal=null
 const clamp=range
 function pose(){
  for(let i=0;i<2;i++){
   const p=pans[i],s=i?1:-1
   p.x=384+s*217*Math.cos(a);p.y=377+s*217*Math.sin(a)
  }
 }
 function wake(seconds=1.6){
  end=Math.max(end,time+seconds)
  if(!closed&&!raf&&!document.hidden){then=performance.now();raf=requestAnimationFrame(loop)}
 }
 function fill(initial=false){
  if(drag)return
  const memory=initial===true?scaleMemory:null
  if(memory&&values.every((v,i)=>v===memory.values[i])){
   items=memory.items;a=memory.a;speed=0;pose()
   reset.disabled=!items.length
   for(const p of items)if(p.pan>=0){p.age=3;place(p)}
   paint()
   if(items.some(p=>p.pan<0&&!p.landed))wake(2)
   return
  }
  const quiet=reduce||(initial===true&&!memory)
  items=[];time=0;end=0;a=initial===true?angle(values):0;speed=0;pose()
  plans.forEach((plan,i)=>{
   pans[i].tilt=0
   const oldCount=memory?panPlans(memory.values)[i].count:0
   const settled=quiet?plan.count:Math.min(oldCount,plan.count)
   const n=plan.count,k=Math.max(0,Math.log2(Math.max(1,n/36)))
   const r=10-k*.85
   const weight=values[i]/(plan.shown*10+n-plan.shown||1)
   for(let j=0;j<n;j++){
    const u=(j+.5)/n,span=Math.min(92,10+Math.sqrt(n)*10)*(1-.8*u*u)
    const gold=Math.floor((j+1)*plan.shown/n)>Math.floor(j*plan.shown/n)
    const h=Math.min(112,Math.sqrt(n)*6.1)
    const dx=(2*((j*.6180339+.18)%1)-1)*span
    const dy=19-h*u*.99-Math.random()*14-Math.abs(dx)*.045
    items.push({pan:i,dx,dy,r:r*(.92+Math.random()*.19),face:(gold?16:0)+j%16,
     weight:weight*(gold?10:1),age:j<settled?2:-(j-settled)*Math.min(.069,1.65/Math.max(1,n-settled)),vx:0,vy:0,x:pans[i].x+dx,y:0})
   }
  })
  reset.disabled=!items.length
  for(const p of items)place(p)
  paint()
  if(items.some(p=>p.age<1))wake(4.2)
 }
 function angle(w){return .26*Math.tanh(2.1*(w[1]-w[0])/(w[1]+w[0]+50))}
 function place(p){
  const b=pans[p.pan],t=b.tilt
  p.x=b.x+p.dx*Math.cos(t)-p.dy*Math.sin(t)
  p.y=b.y+p.dx*Math.sin(t)+p.dy*Math.cos(t)
  if(p.age<.42)p.y-=292*(1-(p.age/.42)**2)
  else if(p.age<.64)p.y-=12*Math.sin((p.age-.42)*Math.PI/.22)
 }
 function spill(p,dir){
  p.pan=-1;p.vx=dir*(35+Math.random()*180);p.vy=-50-Math.random()*150
  p.floor=520+Math.random()*45;p.age=1;p.landed=false
 }
 function advance(dt){
  const weights=[0,0]
  for(const p of items){
   if(drag?.coin===p)continue
   const age=p.age;p.age+=dt
   if(p.pan>=0){
    if(p.age>=.42){
     weights[p.pan]+=p.weight
     if(age<.42)chink(460+Math.random()*350,true)
    }
   }else if(!p.landed){
    p.vy+=1480*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
    if(p.x<12||p.x>756){p.vx*=-.52;p.x=clamp(p.x,12,756)}
    if(p.y>=p.floor){
     p.y=p.floor
     if(p.vy>80)chink(p.vy,false)
     p.vy*=-.29;p.vx*=.6
     if(Math.abs(p.vy)<24)p.landed=true
    }
   }
  }
  plans.forEach((plan,i)=>{if(!plan.count)weights[i]=values[i]})
  const target=angle(weights)
  speed+=((target-a)*47-speed*8.2)*dt
  a=clamp(a+speed*dt,-.31,.31)
  for(const p of pans)if(drag?.bowl!==p)p.tilt*=Math.exp(-7*dt)
  pose()
  for(const p of items)if(p.pan>=0&&drag?.coin!==p)place(p)
 }
 function token(p){
  const r=p.r*(drag?.coin===p?1.3:1)
  const h=p.pan<0&&!p.landed||p.age<.42 ? .32+.65*Math.abs(Math.sin(15*p.age)):.81
  c.drawImage(flatSprites[p.face],p.x-r*1.18,p.y-r*h*1.13,r*2.54,r*2.85*h)
 }
 function paint(){
  c.clearRect(0,0,768,580)
  art.beam(a)
  for(const pan of pans)art.bowl(pan,false)
  for(const p of items)if(p.pan>=0&&p.age>=0&&drag?.coin!==p)token(p)
  for(const pan of pans)art.bowl(pan,true)
  for(const p of items)if(p.pan<0&&drag?.coin!==p)token(p)
  if(drag?.coin)token(drag.coin)
 }
 function loop(now){
  raf=0;if(closed||document.hidden)return
  let dt=Math.min(.055,(now-then)/1000);then=now
  time+=dt
  while(dt>0){const slice=Math.min(dt,.016);advance(slice);dt-=slice}
  paint()
  if(time<end)raf=requestAnimationFrame(loop)
 }
 function pos(e){
  const b=cv.getBoundingClientRect()
  return {x:clamp((e.clientX-b.left)*768/b.width,10,758),y:clamp((e.clientY-b.top)*580/b.height,10,570)}
 }
 cv.onpointerdown=e=>{
  if(drag||e.button!==0)return
  const {x,y}=pos(e)
  let coin=null
  for(let i=items.length-1;i>=0;i--){
   const p=items[i]
   if(p.age>=0&&Math.hypot(p.x-x,p.y-y)<Math.max(14,p.r+4)){coin=p;break}
  }
  const bowl=coin?null:pans.find(b=>Math.abs(x-b.x)<126&&Math.abs(y-b.y-16)<61)
  if(!coin&&!bowl)return
  e.preventDefault();startRoom();cv.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,coin,bowl,x,y,done:false}
  cv.classList.add('holding');wake()
 }
 cv.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {x,y}=pos(e)
  if(drag.coin){drag.coin.x=x;drag.coin.y=y}
  else{
   const pan=drag.bowl
   pan.tilt=clamp((x-drag.x)/95,-.87,.87)
   if(!drag.done&&Math.abs(pan.tilt)>.44){
    drag.done=true
    for(const p of items)if(pans[p.pan]===pan&&p.age>=0)spill(p,Math.sign(pan.tilt))
    chink(720,true)
   }
  }
  wake(2)
 }
 function release(e){
  if(!drag||drag.id!==e.pointerId)return
  const p=drag.coin
  if(p&&e.type==='pointerup'){
   const {x,y}=pos(e)
   const i=pans.findIndex(b=>Math.abs(x-b.x)<110&&Math.abs(y-b.y)<126)
   if(i>=0&&Math.hypot(x-drag.x,y-drag.y)>7){
    p.pan=i;p.dx=clamp(x-pans[i].x,-90,90);p.dy=clamp(y-pans[i].y,-48,10);p.age=.42;chink(420,true)
   }else{
    spill(p,x<384?-1:1);p.x=x;p.y=y
    if(Math.hypot(x-drag.x,y-drag.y)>8){p.vx=0;p.vy=0}
   }
  }
  drag=null;cv.classList.remove('holding');wake(2.5)
 }
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=release
 function resize(){
  const scale=clamp(cv.clientWidth*(window.devicePixelRatio||1)/768,1,2)
  cv.width=Math.round(768*scale);cv.height=Math.round(580*scale);c.setTransform(scale,0,0,scale,0,0);paint()
 }
 function shrink(){
  if(!modal)return
  const d=modal;modal=null;d.onclose=null;home.append(fig);d.close();d.remove()
  zoom.textContent='Развернуть';resize()
 }
 zoom.onclick=()=>{
  if(modal)return shrink()
  modal=document.createElement('dialog');modal.className='countRoom scaleRoom'
  document.body.append(modal);modal.append(fig);modal.onclose=shrink;modal.showModal()
  zoom.textContent='Свернуть';resize()
 }
 reset.onclick=()=>fill(false)
 function visibility(){
  if(document.hidden){cancelAnimationFrame(raf);raf=0}
  else if(time<end)wake(.15)
 }
 const observer=window.ResizeObserver?new ResizeObserver(resize):null
 observer?.observe(cv);document.addEventListener('visibilitychange',visibility)
 clearScale=()=>{
  const weights=values.map((v,i)=>plans[i].count?0:v)
  for(const p of items)if(p.pan>=0)weights[p.pan]+=p.weight
  scaleMemory={values:values.slice(),a:angle(weights),items}
  closed=true;cancelAnimationFrame(raf);observer?.disconnect();document.removeEventListener('visibilitychange',visibility);shrink()}
 startRoom()
 if(!coinSprites.length)makeSprites()
 if(!loadingFace){
  loadingFace=new Image()
  loadingFace.onload=()=>{makeSprites(loadingFace);if(!closed)paint()}
  loadingFace.src=getComputedStyle(cv).getPropertyValue('--face').trim().replace(/^url\(["']?|["']?\)$/g,'')
 }
 pose();resize();fill(true)
}

soundIcon()
// Item rank follows the catalogue until the order is completed.
function star(x){return x.noble?'<span class="honor" title="Знатный предмет" aria-label="Знатный предмет">★</span>':''}
function starButton(x,i){
 return `<button type="button" class="picker rank" aria-label="Знатность · ${esc(x.name)}" title="${x.noble?'Снять отметку знатности':'Отметить знатным'}" aria-pressed="${!!x.noble}" onclick="rankItem(${i})">${x.noble?'★':'☆'}</button>`
}
function refreshNobles(j){
 for(const l of j.lines){
  const x=db.items.find(x=>x.uid===l.uid)
  if(x)l.noble=!!x.noble
 }
}
function rankItem(i){
 const d=structuredClone(db)
 const x=d.items[i];x.noble=!x.noble
 for(const j of d.jobs)if(j.state==='draft')for(const l of j.lines)if(l.uid===x.uid)l.noble=x.noble
 return commit(d,()=>{chosen=i;playFx('write')})
}
function orderStar(j){
 return j.cat===3&&j.lines.some(l=>j.state==='draft'?(db.items.find(x=>x.uid===l.uid)?.noble??l.noble):l.noble)?star({noble:true}):''
}
const sealNames={seal:'K.Z.B',patron:'Панство',hammer:'Молот'}
const hints={seal:'Заверить заказ',patron:'Оплата и материалы панства',hammer:'Отметить молотом'}
const newSeal=(date=stamp())=>({angle:Math.round(Math.random()*30)-15,date})
let armed='',freshKind='',pressDrag=null,overTarget=null
// Moravian eagle traced from the supplied arms, with broad cuts for small wax impressions.
const moravianWing=`<path d="M540 513C501 464 491 438 442 462C356 491 310 386 359 301Q384 356 411 360C370 227 465 196 455 135Q414 63 314 106C240 130 213 20 145 74Q186 82 234 151C180 184 144 261 86 242Q81 370 227 277Q142 416 94 382Q70 519 220 419Q132 581 88 530Q86 700 239 554Q147 741 91 705Q115 897 306 622Q191 896 92 862C93 969 302 1000 408 630Q365 856 329 891C451 918 488 803 506 669Z"/>
<path d="M432 970Q269 1124 237 1000Q202 952 172 1020Q199 1009 227 1051L256 1074C191 1091 113 962 97 1105Q128 1076 153 1111L246 1096Q66 1122 144 1210Q154 1184 188 1190L282 1126Q271 1169 334 1212Q386 1174 329 1102Q355 1069 470 1046Z"/>
<path d="M537 828C455 955 432 969 360 947Q389 1003 442 1001Q428 1117 475 1184C478 1093 529 1072 595 1004Z"/>`
const moravianDie=`<svg aria-hidden="true" viewBox="0 0 128 128">
<circle cx="64" cy="64" r="47" fill="none" stroke="#081e4b" stroke-width="3"/>
<circle cx="64" cy="64" r="43" fill="none" stroke="#102b60" stroke-width="2.4" stroke-dasharray="1 5" stroke-linecap="round"/>
<g transform="translate(30.08 22.45) scale(.053)" fill="#071d49" stroke="#071d49" stroke-linejoin="round" stroke-width="18">
${moravianWing}<g transform="translate(1280) scale(-1 1)">${moravianWing}</g>
<path d="M562 146Q565 100 535 55Q570 51 593 83Q639 -6 694 83Q716 49 751 55L716 146Z"/>
<path d="M555 171Q484 178 527 249Q544 214 619 269C516 243 483 285 455 250Q437 327 619 290Q556 322 555 353C711 314 663 260 631 245L582 207L615 229Q749 280 630 341C617 502 502 334 487 433Q531 410 564 461C424 543 518 680 547 871L506 983L587 1011Q566 1043 541 1050C584 1176 653 1296 543 1301Q484 1299 511 1231Q418 1232 425 1303Q271 1199 208 1273C416 1271 355 1581 615 1383L576 1470L640 1508L704 1470L665 1383C925 1581 864 1271 1072 1273Q1009 1199 855 1303Q862 1232 769 1231Q796 1299 737 1301C627 1296 696 1176 739 1050L693 1011L774 983L733 871C762 680 856 543 757 484C697 419 830 318 763 245Q804 253 829 230Q770 211 716 158L562 158Z"/>
<path fill="#4375b4" stroke="none" d="M567 164L685 186L601 196L632 215L605 222Z M498 550H640V690H499Z M640 690H753V832H640Z M547 832H640V968H547Z M640 968H720V1087H640Z"/>
</g></svg>`

function stampFace(type,mark,mini=false,fresh=false){
 const content=type==='seal'?die:type==='patron'?moravianDie:`<svg aria-hidden="true" viewBox="0 0 128 128"><circle cx="64" cy="64" r="47" fill="none" stroke="#ffe4a4" stroke-width="3"/><circle cx="64" cy="64" r="42" fill="none" stroke="#ffe4a4" stroke-width="2" stroke-dasharray="2 4"/><g transform="rotate(36 64 64)" fill="#572604" stroke="#ffe09a" stroke-width="1.5"><path d="M58 31H70L69 91Q68 95 72 99H56L59 91Z"/><path d="M32 40H75Q89 42 98 58L80 53L71 60H45L42 64H32Z"/><path fill="#bc761e" d="M34 42H41V61H34ZM59 43H68V56H59Z"/></g></svg>`
 return `<span class="wax ${type} ${mini?'miniSeal':''} ${fresh?'fresh':''}" role="img" aria-label="${sealNames[type]}" title="${sealNames[type]}${mark?.date?' · '+esc(mark.date):''}" style="--tilt:${Number(mark?.angle)||0}deg">${content}</span>`
}
function orderBadges(j){
 if(j.cat===4)return sealMark(j)+'<strong>'+money(summary(j).price)+'</strong>'
 const marks=['patron','hammer','seal'].filter(t=>j[t]).map(t=>stampFace(t,j[t],true)).join('')
 return `<span class="ticketData">${marks?'<span class="impressions">'+marks+'</span>':''}${j.patron?'<strong class="paid">'+(j.state==='void'?'Панство':'Уплачено панством')+'</strong>':'<strong>'+money(summary(j).price)+'</strong>'}</span>`
}
function orderMarks(j){
 const marks=['patron','hammer','seal'].filter(t=>j[t]).map(t=>{
  const fresh=effect==='seal'&&t===(freshKind||'seal')
  return `<div class="sealStage ${t} ${fresh?'pouring':''}">${fresh?'<span class="waxDrop"></span><span class="press"><i></i></span>':''}${stampFace(t,j[t],false,fresh)}</div>`
 }).join('')
 return (marks?`<div class="orderImprints">${marks}</div>`:'')+
 (j.patron&&j.state==='draft'?'<div class="patronNote"><b class="paid">Материалы панства</b><button type="button" class="picker" onclick="markOrder(\'patron\',active,true)">Снять печать</button></div>':'')+
 (j.seal?'<em class="signed">Заверено · '+esc(j.seal.date)+'</em>':j.state==='done'?sealButton(j,'jobs',active):'')
}
function stampTools(){
 return `<output id="sealHint" aria-live="polite"></output>`+Object.keys(sealNames).map(t=>`<button type="button" data-die="${t}" title="${hints[t]}" aria-label="${hints[t]}" aria-pressed="false" onpointerdown="takeStamp(event,this)" onclick="chooseStamp('${t}')">${stampFace(t,null)}<span>${sealNames[t]}</span></button>`).join('')
}
function resetStamp(){
 armed='';overTarget?.classList.remove('stampOver');overTarget=null
 pressDrag?.ghost?.remove();pressDrag=null
 document.body.classList?.remove?.('stamping')
 document.querySelectorAll('[data-die]').forEach(b=>b.setAttribute('aria-pressed','false'))
 if($('#sealHint'))$('#sealHint').textContent=''
}
function chooseStamp(t){
 const old=armed;resetStamp()
 if(t===old)return
 armed=t;document.body.classList.add('stamping')
 $('[data-die="'+t+'"]').setAttribute('aria-pressed','true')
 $('#sealHint').textContent=hints[t]+' · выберите заказ'
}
function tellStamp(msg){
 const out=$('#sealHint');if(!out)return
 out.textContent=msg
 setTimeout(()=>{if(out.textContent===msg)out.textContent=''},3300)
}
function takeStamp(e,button){
 if(e.button!==0||!e.isPrimary)return
 pressDrag={id:e.pointerId,x:e.clientX,y:e.clientY,t:button.dataset.die,button}
 button.setPointerCapture(e.pointerId)
}
function stampTarget(el){return el?.closest?.('.tradeRow[data-order],#right')}
document.addEventListener('pointermove',e=>{
 const p=pressDrag
 if(!p||e.pointerId!==p.id)return
 if(!p.ghost){
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<6)return
  p.ghost=p.button.querySelector('.wax').cloneNode(true)
  p.ghost.classList.add('dragWax');document.body.append(p.ghost)
  document.body.classList.add('stamping')
 }
 p.ghost.style.transform='translate('+ (e.clientX-34)+'px,'+(e.clientY-34)+'px) rotate(-12deg)'
 const target=stampTarget(document.elementFromPoint(e.clientX,e.clientY))
 if(target!==overTarget){overTarget?.classList.remove('stampOver');overTarget=target;target?.classList.add('stampOver')}
})
document.addEventListener('pointercancel',()=>{if(pressDrag)resetStamp()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(armed||pressDrag))resetStamp()})
document.addEventListener('pointerup',e=>{
 const p=pressDrag
 if(!p||e.pointerId!==p.id)return
 if(!p.ghost){pressDrag=null;return}
 const target=stampTarget(document.elementFromPoint(e.clientX,e.clientY))
 const block=ev=>{if(ev.target.closest?.('[data-die]')){ev.stopImmediatePropagation();ev.preventDefault()}}
 document.addEventListener('click',block,true)
 setTimeout(()=>document.removeEventListener('click',block,true),80)
 resetStamp()
 if(target)markOrder(p.t,target===right?active:+target.dataset.order)
})
document.addEventListener('click',e=>{
 if(!armed||cat!==3||e.target.closest('#stampDock'))return
 const t=armed,target=stampTarget(e.target);resetStamp()
 if(!target)return
 e.preventDefault();e.stopImmediatePropagation()
 markOrder(t,target===right?active:+target.dataset.order)
},true)
function markOrder(t,i,remove=false){
 if(busy||cat!==3)return
 if(i!==active&&dirty)return tellStamp('Сначала сохраните открытый заказ')
 if(i!==active)openJob(i)
 if(!cart||cart.cat!==3)return tellStamp('Сначала создайте заказ')
 if(t==='patron'&&cart.state!=='draft')return tellStamp('Синяя печать доступна только в работе')
 if(cart[t]&&!remove)return tellStamp('Печать уже стоит')
 if(t==='seal'){
  if(cart.state==='done')return certify('jobs',i)
  if(cart.state!=='draft')return tellStamp('Заказ отменён')
  if(!cart.lines.length)return tellStamp('Сначала добавьте предмет')
  if(!$('#jobForm').reportValidity())return
  if(!cart.name.trim())return postTrade('done')
  if($('#finishJob').disabled)return tellStamp('Недостаточно материалов на складе')
  dialog.innerHTML='<h2>Заверить заказ?</h2><p>'+esc(cart.name)+' · '+(cart.patron?'Материалы и оплата панства. Склад и баланс не изменятся.':'Со склада спишутся материалы. Доход и расходы попадут в бухгалтерию.')+'</p><div class="actions"><button onclick="dialog.close()">Назад</button><button class="red" id="stampFinish">Завершить и заверить</button></div>'
  $('#stampFinish').onclick=()=>postTrade('done',false,true)
  dialog.showModal();return
 }
 const change=j=>{if(remove)delete j[t];else j[t]=newSeal()}
 if(i<0||dirty){
  change(cart);dirty=true;freshKind=t;effect=remove?'tear':'seal';quote();showEffects();freshKind=''
  tellStamp('Изменения в черновике · сохраните заказ')
  return
 }
 const d=structuredClone(db);change(d.jobs[i])
 return commit(d,()=>{cart=structuredClone(d.jobs[i]);freshKind=t;effect=remove?'tear':'seal'}).finally(()=>{freshKind=''})
}

init()

// Each illuminated stem has its own aspect ratio. Fit whole stems to the space.
function drawMargins(){
 const rails=document.querySelectorAll('.marginalia .outer,.edgeRail')
 const sequences=[[0,6,2,5],[3,4,1,7],[1,6,0,4,2,7,3,5],[7,2,5,3,4,1,6,0]]
 rails.forEach((rail,i)=>{
  const update=()=>{
   const w=rail.clientWidth,h=rail.clientHeight
   if(!w||!h)return
   const pattern=sequences[i]
   let tokens=[],len=0
   while(len<h/w&&tokens.length<200){
    const n=pattern[tokens.length%pattern.length]
    tokens.push(n);len+=n<4?7.5:12
   }
   const scale=Math.min(w,h/len)
   rail.innerHTML=tokens.map(n=>{
    const tall=n>=4
    return `<span class="stem ${tall?'bloom':''}" style="width:${scale}px;height:${(tall?12:7.5)*scale}px;background-position:${(tall?[0,33.333,66.667,100]:[4,34,65,96])[n%4]}% center"></span>`
   }).join('')
  }
  if(window.ResizeObserver)new ResizeObserver(update).observe(rail)
  else update()
 })
}
drawMargins()
