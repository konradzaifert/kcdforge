const $=s=>document.querySelector(s), dialog=$('dialog'), left=$('#left'), right=$('#right')
const groups={0:'Руды и металлы',9:'Шкуры и растения',13:'Древесина и смолы',18:'Отделка и реагенты',22:'Редкости и обломки',25:'Составные материалы'}
const names='Железная руда|Медная руда|Серебряная руда|Золотая руда|Уголь|Самородки чистого серебра|Метеоритное железо|Чистое серебро|Цветное золото|Шкура|Крапива|Рога|Кожа акулы|Брёвна|Экзотическая древесина|Древки|Сосновая смола|Каменная смола|Порошок эмали|Яшма|Acidum chloridum|Бура|Драконий коготь|Обломок оружия|Сломанный топор|Сталь|Кожа|Набивка'.split('|')
const recipes=[[[0,3],[4,2]],[[9,1]],[[26,1],[10,3]]]
const seed={prices:[4,8,55,15,3,1000,985,78,0,13,3,19,0,6,9,13,9,0,0,0,0,0,0,500,1],pics:{},margin:25,items:[
['Мрачный цервельер','Голова',4,4.5,109,80,27,120,[[25,60],[2,2],[9,12]]],
['Миланская кираса','Торс',8,12,145,150,75,350,[[25,90],[26,8],[27,6]]],
['Латные перчатки','Кисти',5,2,78,85,31,90,[[25,15],[26,6]]],
['Рыцарский бацинет','Голова',7,6,130,110,55,220,[[25,65],[27,4]]],
['Кольчуга','Торс',3,8,56,87,15,115,[[25,40],[26,2]]],
['Латные сапоги','Ноги',6,4,94,105,40,165,[[25,32],[26,4]]],
['Длинный меч','Меч',5,2,78,90,12,160,[[25,20],[26,2]]],
['Боевой топор','Топор',2,3,5,65,35,80,[[25,10],[15,1]]],
['Рыцарская булава','Булава',9,4,0,5,140,250,[[25,32],[3,3],[26,2]]]
].map(([name,slot,tier,weight,a,b,c,fee,parts],art)=>({name,slot,tier,weight,a,b,c,fee,parts,art,cat:+(art>=6),demo:true}))}
const tabs=['Броня','Оружие','Настройки'], tiers=Array.from({length:11},(_,i)=>i), stats=['Колющий','Режущий','Дробящий']
const money=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' <i title="Гроши">г</i>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const unit=(id,p=db.prices)=>id<25?p[id]:cost(recipes[id-25],p)/2
const cost=(parts,p=db.prices)=>parts.reduce((sum,[id,q])=>sum+unit(id,p)*q,0)
const total=x=>(cost(x.parts)+x.fee)*(1+db.margin/100)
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
 else localStorage.setItem(key,JSON.stringify(next))
 db=next;dirty=false;dialog.close();after?.();render()
 }catch(e){alert('Запись не сохранена. '+e.message)}
 finally{busy=false;document.body.inert=false}
}
function theme(dark){
 document.body.classList.toggle('dark',dark)
 $('#theme').innerHTML=dark?'☀　Светлая тема':'☾　Тёмная тема'
}
theme(localStorage.forgeTheme==='dark')
$('#theme').onclick=()=>{theme(!document.body.classList.contains('dark'));localStorage.forgeTheme=document.body.className}
const art=x=>x.pic?'<img alt="" src="'+esc(x.pic)+'">':Number.isInteger(x.art)?'<span class="art" style="background-position:'+x.art%3*50+'% '+Math.floor(x.art/3)*50+'%"></span>':'<span class="blank">✥</span>'
function navigate(n){
 if(dirty&&!confirm('Отменить изменения настроек?'))return
 dirty=false;cat=n;tier=0;query='';chosen=-1;render();scrollTo(0,0)
}
function render(){
 $('nav').innerHTML=tabs.map((t,i)=>`<button class="${i===cat?'active':''}" onclick="navigate(${i})"><span>${['⛨','⚔','⚙'][i]}</span>${t}</button>`).join('')
 $('footer').textContent=(online?'Общая книга · обновите страницу для загрузки изменений':'Хранение в этом браузере')+'　✦　KCD II Roleplay'
 if(cat===2)return settings()
 left.innerHTML=`<small>Глава ${cat?'II':'I'}　✦　Каталог</small><div class="row"><h1>${tabs[cat]}</h1><button class="red" onclick="edit()">＋ Добавить предмет</button></div>
 <input type="search" placeholder="Поиск по названию или типу…" aria-label="Поиск" value="${esc(query)}" oninput="query=this.value;list()">
 <div class="tiers"></div><div id="entries"></div>`
 list()
}
function list(){
 $('.tiers').innerHTML='Тир '+tiers.map(n=>`<button class="${tier===n?'red':''}" onclick="tier=${n};list()">${n||'Все'}</button>`).join('')
 const ids=db.items.map((_,i)=>i).filter(i=>{let x=db.items[i];return x.cat===cat&&(!tier||x.tier===tier)&&(x.name+' '+x.slot).toLowerCase().includes(query.trim().toLowerCase())})
 if(!ids.includes(chosen))chosen=ids[0]
 $('#entries').innerHTML=ids.map(i=>{
 const x=db.items[i]
 return `<button class="entry ${i===chosen?'selected':''}" onclick="chosen=${i};list();if(innerWidth<861)right.scrollIntoView()">
 ${art(x)}<span><b>${esc(x.name)}</b><em>${esc(x.slot)} · Тир ${x.tier}</em></span><strong>${money(total(x))}</strong>›</button>`
 }).join('')||'<p>Предметов не найдено. Выберите другой тир или добавьте предмет.</p>'
 const x=db.items[chosen]
 right.innerHTML=x?`<div class="row"><small>Тир ${x.tier}　✦　${esc(x.slot)}</small><button onclick="edit(chosen)">✎ Изменить</button></div>
 <h2>${esc(x.name)}</h2><div class="hero">${art(x)}</div>
 <div class="row"><small>${cat?'Урон':'Защита'}</small><b>Вес　${x.weight.toLocaleString('ru')}</b></div>
 ${[x.a,x.b,x.c].map((n,i)=>`<div class="stat">${stats[i]}<b>${n}</b><div><div style="width:${Math.min(100,n/1.6)}%"></div></div></div>`).join('')}
 <h3>Рецепт</h3>${x.parts.map(([id,q])=>`<div class="line">${thumb(id)}${names[id]} × ${q}<span>${money(unit(id)*q)}</span></div>`).join('')||'Нет материалов'}
 <h3>Стоимость</h3>${bill(x)}${x.demo?'<em>Пример · рецепт и цены можно изменить</em>':''}`:'<h2>Нет выбранного предмета</h2>'
}
function thumb(id,pics=db.pics){return pics[id]?art({pic:pics[id]}):'<span class="gem">◆</span>'}
function bill(x){return `<div class="line">Материалы<span>${money(cost(x.parts))}</span></div><div class="line">Работа на верстаке<span>${money(x.fee)}</span></div><div class="line sum">Заказчику (+${db.margin}%)<span>${money(total(x))}</span></div>`}
async function upload(input,done){
 const file=input.files[0];if(!file)return
 const save=input.closest('form,article').querySelector('.save')
 save.disabled=true
 try{
 const img=await createImageBitmap(file), canvas=document.createElement('canvas'), scale=Math.min(1,360/Math.max(img.width,img.height))
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 done(canvas.toDataURL('image/webp',.82))
 }catch{alert('Не удалось открыть картинку. Попробуйте PNG или JPEG.')}
 finally{save.disabled=false}
}
const numeric=(v,attrs='')=>`<input type="number" min="0" max="100000000" required step="0.01" value="${v}" ${attrs}>`
function settings(){
 draft=structuredClone(db)
 left.innerHTML=`<small>Глава III　✦　Настройки</small><h1>Аукцион</h1><p>Цена за единицу в грошах. Нажмите на значок, чтобы загрузить изображение.</p>
 ${names.map((n,i)=>`${groups[i]?'<h3>'+groups[i]+'</h3>':''}<div class="material"><label class="upload" title="Загрузить изображение"><span>${thumb(i)}</span><input hidden type="file" accept="image/*" onchange="changePic(this,${i})"></label>${n}${i<25?numeric(db.prices[i],`aria-label="${n}" oninput="draft.prices[${i}]=+this.value;dirty=true;derived()"`):'<b id="v'+i+'"></b>'}</div>`).join('')}`
 right.innerHTML=`<aside><small>Мастерская</small><h2>Цена заказчику</h2><p>Наценка применяется к сумме стоимости материалов и работы на верстаке для всей книги.</p>
 <label class="row">Наценка, % ${numeric(db.margin,'oninput="draft.margin=+this.value;dirty=true"')}</label>
 <h3>Составные рецепты</h3><div id="comp"></div><button class="red save" onclick="saveSettings()">Сохранить настройки</button>
 <h3>Данные книги</h3><p>${online?'Общий доступ без пароля. Любой посетитель может изменить книгу.':'Сейчас книга хранится в этом браузере. Для общего доступа подключите Supabase по инструкции.'}</p>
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
function saveSettings(){
 for(const el of document.querySelectorAll('article input[type=number]'))if(!el.reportValidity())return
 commit(draft,()=>alert('Настройки сохранены'))
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='forge.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function check(d){
 const num=n=>Number.isFinite(n)&&n>=0&&n<=1e8
 const pic=s=>typeof s==='string'&&/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(s)
 if(!num(d.margin)||!Array.isArray(d.prices)||d.prices.length!==25||!d.prices.every(num)||!Object.values(d.pics).every(pic)||!Array.isArray(d.items)||!d.items.every(x=>
 [0,1].includes(x.cat)&&tiers.includes(x.tier)&&x.tier&&typeof x.name==='string'&&typeof x.slot==='string'&&(!x.pic||pic(x.pic))&&[x.a,x.b,x.c,x.weight,x.fee].every(num)&&Array.isArray(x.parts)&&x.parts.every(([id,q])=>Number.isInteger(id)&&names[id]&&num(q)&&q>0)))throw Error('Неверный формат книги')
 return d
}
async function restore(el){
 if(!el.files.length)return
 try{const data=check(JSON.parse(await el.files[0].text()))
 if(confirm('Заменить всю книгу данными из файла?'))commit(data)}
 catch{alert('Проверьте файл резервной копии.')}el.value=''
}
function edit(i){
 const x=structuredClone(db.items[i]||{name:'',slot:'',cat,tier:tier||1,a:0,b:0,c:0,weight:0,fee:0,parts:[]})
 dialog.innerHTML=`<form><div class="row"><h2>${i==null?'Новый предмет':'Изменить предмет'}</h2><button type="button" onclick="dialog.close()">✕</button></div>
 <div class="row"><div id="portrait">${art(x)}</div><label class="upload">Загрузить картинку<input hidden type="file" accept="image/*"></label></div>
 <label>Название<input name="title" required pattern=".*\\S.*" maxlength="90" value="${esc(x.name)}"></label>
 <div class="fields"><label>Тип / слот<input name="slot" maxlength="45" value="${esc(x.slot)}"></label>
 <label>Тир<select name="tier">${tiers.slice(1).map(t=>`<option ${t===x.tier?'selected':''}>${t}</option>`).join('')}</select></label></div>
 <h3>${cat?'Урон':'Защита'} и вес</h3><div class="fields">${['a','b','c','weight'].map((k,j)=>'<label>'+(stats[j]||'Вес')+numeric(x[k],'name="'+k+'"')+'</label>').join('')}</div>
 <h3>Рецепт</h3><div id="parts"></div><button type="button" id="plus">＋ Материал</button>
 <label class="row">Работа на верстаке ${numeric(x.fee,'name="fee"')}</label><div id="estimate"></div>
 <div class="row">${i==null?'':'<button type="button" id="remove">Удалить</button>'}<button class="red save">Сохранить</button></div></form>`
 const f=$('form')
 f.querySelector('[type=file]').onchange=e=>upload(e.target,url=>{x.pic=url;f.querySelector('#portrait').innerHTML=art(x)})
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
 e.preventDefault();estimate()
 x.name=f.elements.title.value.trim();x.slot=f.elements.slot.value.trim()||tabs[cat];x.demo=false
 for(const k of ['a','b','c','tier','weight'])x[k]=+f.elements[k].value
 const items=db.items.slice(),index=i??items.length;items[index]=x
 commit({...db,items},()=>{query='';tier=0;chosen=index})
 }
 dialog.showModal()
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
async function init(){
 try{db=check((online?await api():JSON.parse(localStorage.getItem(key)))||seed);render()}
 catch(e){left.textContent='Не удалось открыть книгу. '+e.message+' Проверьте настройки и обновите страницу.'}
}
init()
