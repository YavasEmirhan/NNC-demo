(function(){
const $=s=>document.querySelector(s),root=document.documentElement,film=$('#film'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tall=()=>innerWidth/innerHeight<.95,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const SRC={l:{img:'assets/hero-l-1920.webp',mask:'assets/mask-l.png',lamp:[.893,.132],aim:[.5,.3],fx:.9,film:'assets/opening-l.mp4',poster:'assets/poster-l.jpg'},p:{img:'assets/hero-p-1080.webp',mask:'assets/mask-p.png',lamp:[.704,.139],aim:[.1,.25],film:'assets/opening-p.mp4',poster:'assets/poster-p.jpg'}};
let kind=tall()?'p':'l',hero=null,serv=null,pointer=null;

/* ---------- the film ---------- */
const LOG=[[0,'02:14','Storm. No bearing.'],[1.7,'02:15','A light, ahead.'],[8.6,'02:16','Course set.']];let li=-1,horned=false,signed=false;
function done(){if(root.classList.contains('done'))return;root.classList.add('done');hero&&hero.run(true);$('#log').classList.add('sw')}
function log(t){let i=-1;LOG.forEach((l,k)=>{if(t>=l[0])i=k});if(i===li)return;li=i;const p=$('#log');p.classList.add('sw');setTimeout(()=>{p.firstElementChild.innerHTML='<b>'+LOG[i][1]+'</b>'+LOG[i][2];p.classList.remove('sw')},li?380:60)}
function play(){root.classList.remove('done');li=-1;horned=signed=false;$('#sign').classList.remove('on');hero&&hero.run(false);film.currentTime=0;const r=film.play();r&&r.catch(done);requestAnimationFrame(watch)}
function watch(){if(root.classList.contains('done'))return;const t=film.currentTime,d=film.duration||14.6;log(t);
  if(t>1.5&&!horned){horned=true;Sound.horn()}
  if(t>5.2&&!signed){signed=true;$('#sign').classList.add('on')}
  Sound.mix(clamp(1-(t-6)/1.2,0,1),clamp(1-(t-8)/6,.25,1),t);
  if(film.ended||t>d-.75){done();return}requestAnimationFrame(watch)}
film.poster=SRC[kind].poster;film.src=SRC[kind].film;film.addEventListener('error',done);
const still=$('#heroStill');still.src=SRC[kind].img;
$('#skipFilm').onclick=()=>{film.pause();done()};$('#replay').onclick=()=>{scrollTo(0,0);play()};
addEventListener('scroll',()=>{if(!root.classList.contains('done')&&scrollY>innerHeight*.25){film.pause();done()}},{passive:true});
$('#snd').onclick=e=>{const v=Sound.toggle();e.currentTarget.textContent=v?'Turn sound off':'Turn sound on';e.currentTarget.setAttribute('aria-pressed',v)};
if(calm||(location.hash&&location.hash!=='#top'))done();else play();

/* ---------- the live sea: the pointer, or the scroll on a phone, aims the beam ---------- */
Sea($('#heroSea'),{src:SRC[kind],aim:SRC[kind].aim,dark:.2,frame(S,t){const a=SRC[kind].aim;
  if(pointer){const u=S.toUV(pointer[0],pointer[1]);S.aim=u}else S.aim=[a[0],a[1]+.05*Math.sin(t*.35)+scrollY/innerHeight*.5];
  if(Sound.on)Sound.mix(0,.25,t)}}).then(S=>{hero=S;$('#heroSea').classList.add('ok');S.draw(1);window.__hero=S;if(root.classList.contains('done')&&!calm)S.run(true)}).catch(()=>still.classList.add('ok'));
if(matchMedia('(pointer:fine)').matches){$('#top').addEventListener('pointermove',e=>{pointer=[e.clientX,e.clientY]});$('#top').addEventListener('pointerleave',()=>pointer=null)}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const k=tall()?'p':'l';if(k!==kind){kind=k;still.src=SRC[k].img;hero&&hero.set(SRC[k])}},200)});

/* ---------- services ---------- */
const S7=[['Social Media','Content strategy, Reels, posts and day to day management on every platform that matters to you.'],['Creative','Campaign ideas, graphics, ads, menus, brochures and the words that go with them.'],['Production','Photography, video, drone and event coverage, edited and delivered in every format.'],['Branding','Logo, color, type and guidelines. How you look, how you sound and the story you tell.'],['Digital','Websites, landing pages, SEO, online stores and Meta ads.'],['Influence','Creator campaigns and local partnerships, from research to review.'],['Business Support','Marketing plans and audits, plus help with setting up a business in the U.S.']];
const LINK=['social','creative','production','branding','digital','influence','business'];
$('#marks').innerHTML=S7.map((s,i)=>`<li data-i="${i}"><a href="https://yavasemirhan.github.io/nnc-w99/services.html#svc-${LINK[i]}">${s[0]}</a></li>`).join('');
const items=[...document.querySelectorAll('#marks li')],say=$('#say');let act=-1,hold=false;
function pick(i){if(i===act)return;act=i;items.forEach((x,k)=>x.classList.toggle('on',k===i));say.classList.add('sw');setTimeout(()=>{say.firstElementChild.textContent=S7[act][1];say.classList.remove('sw')},act<0?0:220)}
items.forEach((x,i)=>{x.firstElementChild.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hold=true;pick(i)}});x.firstElementChild.addEventListener('focus',()=>{hold=true;pick(i)})});
$('#marks').addEventListener('pointerleave',()=>hold=false);pick(0);
Sea($('#servSea'),{src:{img:'assets/sea.webp',mask:'assets/mask-sea.png',lamp:[.767,.185],fx:.75},aim:[.3,.4],dark:.7,frame(S){S.pow=tall()?.62:1;const r=items[act].getBoundingClientRect(),a=items[act].firstElementChild.getBoundingClientRect();S.aim=S.toUV(Math.min(a.left+a.width*.55,innerWidth*.6),r.top+r.height*.5)}}).then(S=>{serv=S;S.draw(1);vis()}).catch(()=>$('#servSea').remove());

/* ---------- scroll: one scene goes dark, the next is lit ---------- */
const sec=$('#services');
function vis(){const y=scrollY,h=innerHeight,p=clamp(y/h,0,1),r=sec.getBoundingClientRect();$('#top').style.setProperty('--out',clamp((p-.25)/.6,0,1));
  const q=clamp(1-r.top/h,0,1);sec.style.setProperty('--in',1-clamp((q-.45)/.55,0,1));
  if(!hold&&!calm){const k=clamp(-r.top/(r.height-h),0,.999);if(r.top<h)pick(Math.floor(k*7))}
  if(!calm){hero&&root.classList.contains('done')&&hero.run(p<.98);serv&&serv.run(r.top<h&&r.bottom>0)}}
addEventListener('scroll',vis,{passive:true});addEventListener('resize',vis);vis();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!root.classList.contains('done'))film.pause();else if(!root.classList.contains('done'))film.play().catch(done)});
})();
