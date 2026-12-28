(() => {
 'use strict';
 const $=selector=>document.querySelector(selector);
 const $$=selector=>Array.from(document.querySelectorAll(selector));
 const show=(selector,flag)=>{$(selector).hidden=!flag;};
 const txt=(selector,value)=>{$(selector).textContent=value;};
 const top=()=>window.scrollTo({left:0,top:0,behavior:'instant'});
 const sections=['home','philosophy','process','lineup','gifts','story','trade'];
 let lang='ja', filter='all', sku;
 const t=key=>window.words[lang][key];
 const scene=window.createScene(t);
 const skuIds=[167,166,165,164,163,162,161,160];
 const category=id=>id>165?'bottles':id===165?'limited':id>162?'mini':'gifts';
 function illustrate(host,id){
   host.dataset.art=String(id);
   const count=id<=162?2:1;
   const drawing=document.createElement('span');
   drawing.className='etching';
   drawing.setAttribute('aria-hidden','true');
   for(let i=0;i<count;i++){
     const img=document.createElement('img');
     img.src='art/vessel.svg';img.alt='';
     if([166,164,161].includes(id)||(id===160&&i===1))img.className='silver';
     if(id===165)img.className='obsidian';
     drawing.append(img);
   }
   host.replaceChildren(drawing);
 }
 const current=()=>skuIds.filter(id=>filter==='all'||filter===category(id));
 const items=t=>window.words[t].items;
 const nodes = new Map();
 function openDialog(id){
   const d=$(id);d.showModal();d.scrollTop=0;scene.update();
 }
 $$('dialog').forEach(d=>{
   d.querySelector('.close').onclick=()=>d.close();
   d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const box=d.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
   });
   d.addEventListener('close',scene.update);
 });
 $$('.lang').forEach(box=>{
   box.innerHTML='<svg aria-hidden="true"><use href="#globe"/></svg><span></span><select class="language" data-label="language"><option lang="ja" value="ja">日本語</option><option lang="en" value="en">English</option><option lang="ko" value="ko">한국어</option></select>';
   box.querySelector('select').onchange=e=>translate(e.target.value);
 });
 $$('nav').forEach(nav=>sections.forEach((s,i)=>{
   if(i===0 && nav.classList.contains('desktop'))return;
   const a=document.createElement('a');
   a.href='#'+s;a.dataset.t=s;a.dataset.index='0'+i;
   a.onclick=()=>{
     if($('#menu').open)$('#menu').close();
     if(s==='lineup')setFilter('all');
   };
   nav.append(a);
 }));
 function buildCatalog(){
   for(const id of skuIds){
     const button=document.createElement('button');
     button.type='button';button.className='item';button.dataset.sku=id;
     button.innerHTML='<span class="pack"></span><span class="item-title"></span><span class="item-spec"></span><span class="illustration-note" data-t="image"></span>';
     illustrate(button.querySelector('.pack'),id);
     button.setAttribute('aria-haspopup','dialog');
     button.onclick=()=>{openItem(id);openDialog('#detail');};
     nodes.set(id,button);$('#catalog').append(button);
   }
 }
 function setFilter(next){
   filter=next;
   $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
   nodes.forEach((b,id)=>{b.hidden=filter!=='all'&&category(id)!==filter;});
 }
 function openItem(id){
   sku=id;
   const [name,spec,desc]=items(lang)[sku];
   txt('#detail-name',name);txt('#spec',spec);txt('#desc',desc);
   const list=current(),n=list.indexOf(id)+1;
   txt('#detail-count',t(category(id))+'　/　0'+n+' — 0'+list.length);
   illustrate($('#bigPic'),id);
   $('#detail .source').href='https://044yangjo.com/shop_view/?idx='+id;
   show('#prev',list.length>1);show('#next',list.length>1);
   $('#detail').scrollTop=0;
 }
 function move(step){const list=current();openItem(list[(list.indexOf(sku)+step+list.length)%list.length]);}
 $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
 $('#detail').onkeydown=e=>{
   if(e.key==='ArrowLeft')move(-1);
   if(e.key==='ArrowRight')move(1);
 };
 $('#detail-name').setAttribute('aria-live','polite');
 function translate(code){
   lang=code;
   document.documentElement.lang=code;
   document.title=t('title');
   $('meta[name=description]').content=t('description');
   $('meta[property="og:title"]').content=t('title');
   $('meta[property="og:description"]').content=t('description');
   $('meta[property="og:locale"]').content=({ja:'ja_JP',en:'en_US',ko:'ko_KR'})[lang];
   $$('[data-t]').forEach(n=>{n.textContent=t(n.dataset.t);});
   if(code==='ja'){
    $$('.warn').forEach(w=>{
      const point=w.textContent.indexOf('。')+1;
      const span=document.createElement('span');
      span.textContent=t('warning').slice(point);
      w.replaceChildren(t('warning').slice(0,point),span);
    });
   }
   $$('[data-label]').forEach(n=>n.setAttribute('aria-label',t(n.dataset.label)));
   $$('.lang').forEach(box=>{
     const select=box.querySelector('select');
     select.value=code;
     box.querySelector('span').textContent=select.selectedOptions[0].textContent;
   });
   nodes.forEach((b,id)=>{
     const [name,spec]=items(lang)[id];
     b.querySelector('.item-title').textContent=name;
     b.querySelector('.item-spec').textContent=spec;
     b.setAttribute('aria-label',name+'　'+spec+'　'+t('image')+'　'+t('view'));
   });
   $('#hero-source').title=t('originLink');
   $('#hero-source').setAttribute('aria-label',t('image')+'　'+t('originLink'));
   scene.label();
 }
 function leave(){
   scene.stop();
   show('#app',false);show('#gate',true);show('#verify',false);show('#blocked',true);
   top();$('#back').focus({preventScroll:true});
 }
 $('#no').onclick=leave;$('#exit').onclick=leave;
 $('#back').onclick=()=>{
    show('#verify',true);show('#blocked',false);top();$('#yes').focus({preventScroll:true});
 };
 $('#yes').onclick=()=>{
   show('#gate',false);show('#app',true);setFilter('all');top();
   $('#home').focus({preventScroll:true});scene.start();onScroll();
 };
 $('#menuOpen').onclick=()=>openDialog('#menu');
 $('#tradeOpen').onclick=()=>openDialog('#business');
 $('#creditsOpen').onclick=()=>openDialog('#credits');
 $('#menuCredits').onclick=()=>{$('#menu').close();openDialog('#credits');};
 $('[href="#lineup"].under:not(#seeGifts)').onclick=()=>setFilter('all');
 $('#seeGifts').onclick=()=>setFilter('gifts');
 $$('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
 $$('.steps button').forEach((b,i)=>b.onclick=()=>{
   $$('.steps button').forEach((a,j)=>{
    a.setAttribute('aria-expanded',String(i===j));show('#st'+(j+1),i===j);
    $$('.make img')[j].classList.toggle('active',i===j);
   });
 });
 function onScroll(){
   $('#bar').classList.toggle('fixed',window.scrollY>45);
   const currentId=sections.filter(s=>$('#'+s).getBoundingClientRect().top<innerHeight*.36).pop();
   $$('.desktop a').forEach(a=>a.classList.toggle('active',a.hash==='#'+currentId));
 }
 window.addEventListener('scroll',onScroll,{passive:true});
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target);}
 }),{threshold:.07});
 $$('.reveal').forEach(el=>observer.observe(el));
 buildCatalog();translate('ja');
})();
