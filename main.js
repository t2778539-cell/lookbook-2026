const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=$('#menu'),nav=$('#nav'),viewer=$('#viewer'),media=$('#media'),cover=$('#cover'),pause=$('#pause'),slide=$('#slide')
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
const offers=[
['AI-фотосъёмка','Для карточки товара и витрины. Подберу модель и фон, покажу посадку и детали изделия. Подготовлю фотографии для Wildberries, Ozon или вашего сайта.'],
['Рекламный ролик','Для запуска продукта или сезонной акции. Согласуем сценарий и ключевые кадры. Смонтирую видео с музыкой под вертикальный или горизонтальный формат.'],
['Лукбук коллекции','Подберу общую стилистику для всей линейки. Покажу каждую вещь в нескольких ракурсах с одной моделью, светом и фоном.'],
['AI-модель бренда','Создам виртуальную героиню по вашему брифу. Согласуем портрет, профиль и образ в полный рост. Эти кадры станут основой для следующих съёмок.'],
['Рекламная кампания','От визуальной идеи до серии фотографий и видео. Составлю план съёмки и подготовлю материалы для сайта, соцсетей и рекламы.']]
offers.forEach(([name,body],i)=>{$('#service').add(new Option(name,name));$('#offers').insertAdjacentHTML('beforeend','<details '+(!i?'open':'')+'><summary><span>0'+(i+1)+'</span>'+name+'</summary><div><p>'+body+'</p><a href="#brief" data-choice="'+name+'">Узнать стоимость ↗</a></div></details>')})
$('#service').add(new Option('Нужна консультация'))
function brief(){let p=$('#product').value.trim();return 'Гузель, здравствуйте! Хочу обсудить проект.\nУслуга: '+$('#service').value+'\nПлощадка: '+$('#platform').value+(p?'\nТовар: '+p:'')+'\nПодскажите, пожалуйста, стоимость и сроки.'}
function sync(){$('#send').href='https://t.me/ImaevaGuzel?text='+encodeURIComponent(brief());$('#copied').textContent=''}
$('form').oninput=sync;$('form').onchange=sync;$('form').onsubmit=e=>e.preventDefault();sync()
all('[data-choice]').forEach(a=>a.onclick=()=>{$('#service').value=a.dataset.choice;if(a.dataset.choice==='Рекламный ролик')$('#platform').selectedIndex=1;sync()})
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(brief());$('#copied').textContent='Бриф скопирован'}catch{$('#copied').textContent=brief();let r=document.createRange();r.selectNodeContents($('#copied'));let s=getSelection();s.removeAllRanges();s.addRange(r)}}
let photos=[],current=0
all('[data-pics]').forEach(g=>g.dataset.pics.split(';').forEach(pair=>{let [file,alt]=pair.split('|'),id=photos.push({file,alt})-1;g.insertAdjacentHTML('beforeend','<figure><button class="photo" data-id="'+id+'" aria-label="Увеличить фото — '+alt+'"><img loading="lazy" src="assets/'+file+'.webp" alt="'+alt+'"></button><figcaption>'+alt+'</figcaption></figure>')}))
all('[data-clip]').forEach(g=>{let [file,name]=g.dataset.clip.split('|');g.innerHTML='<figure><div class="clip"><video muted playsinline loop preload="none" src="assets/'+file+'.mp4" poster="assets/'+file+'_poster.jpg" aria-label="'+name+'"></video><button aria-label="Открыть видео — '+name+'" data-film="assets/'+file+'.mp4" data-title="'+name+'">⤢</button></div><figcaption>'+name+'</figcaption></figure>';g.querySelector('video').onclick=()=>g.querySelector('button').click()})
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let active=new Set(),stopped=reduce,idx=0
const clips=all('main video')
function playback(){clips.forEach(v=>{if(!active.has(v)||document.hidden||viewer.open||(v===cover?(idx!==0||stopped):reduce))v.pause();else v.play().catch(()=>{})})}
let io=new IntersectionObserver(entries=>{for(let entry of entries){if(entry.isIntersecting)active.add(entry.target);else active.delete(entry.target)}playback()},{threshold:.08})
clips.forEach(v=>{v.muted=true;io.observe(v)});document.addEventListener('visibilitychange',playback)
function playLabel(){pause.textContent=cover.paused?'▶':'Ⅱ';pause.setAttribute('aria-label',cover.paused?'Включить видео':'Пауза')}
cover.onplay=cover.onpause=playLabel;cover.onended=()=>{stopped=true;pause.textContent='↻';pause.setAttribute('aria-label','Повторить видео')};playLabel()
pause.onclick=()=>{stopped=!cover.paused;if(cover.ended){cover.currentTime=0;stopped=false}playback()}
function change(n){idx=(n+3)%3;cover.hidden=idx!==0;slide.hidden=!idx;pause.style.visibility=idx?'hidden':'visible';if(idx){slide.src='assets/'+(idx===1?'glow':'ad_fur')+'.webp';slide.alt=idx===1?'Кампания VELÉA':'Кампания AURÉLIE'}$('#counter').textContent='0'+(idx+1);playback()}
$('#next').onclick=()=>change(idx+1);$('#prev').onclick=()=>change(idx-1)
function show(name,film){$('#title').textContent=name;$('#left').hidden=$('#right').hidden=film;if(!viewer.open)viewer.showModal();playback()}
function picture(n){current=(n+photos.length)%photos.length;let {file,alt}=photos[current];let pic=new Image();pic.alt=alt;pic.src='assets/'+file+'.webp';media.replaceChildren(pic);show(alt,false)}
all('.photo').forEach(b=>b.onclick=()=>picture(+b.dataset.id))
$('#left').onclick=()=>picture(current-1);$('#right').onclick=()=>picture(current+1)
all('[data-film]').forEach(b=>b.onclick=()=>{let v=document.createElement('video');v.src=b.dataset.film;v.controls=true;v.playsInline=true;v.setAttribute('aria-label',b.dataset.title);v.muted=v.src.includes('clip_');media.replaceChildren(v);show(b.dataset.title,true);v.play().catch(()=>{})})
$('.close').onclick=()=>viewer.close();viewer.onclose=()=>{let v=media.querySelector('video');if(v)v.pause();media.replaceChildren();playback()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false);if(viewer.open&&media.querySelector('img')){if(e.key==='ArrowRight')picture(current+1);if(e.key==='ArrowLeft')picture(current-1)}})
let start=0;media.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true});media.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-start;if(media.querySelector('img')&&Math.abs(dx)>60)picture(current-Math.sign(dx))},{passive:true})
