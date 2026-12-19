// 사이트와 로컬 미리보기에서 같은 회차 목록을 사용한다.
(() => {
  const books=window.AnimationBooks;
  const ids=Object.keys(books);
  const kind='animation',label='애니메이션';
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  window.AnimationPlayer={kind,label,episode:id=>ids.includes(id)?books[id]:null,mount};
  let playOnOpen=null;
  function mount(view,film,{part,epName,focus,blank,player,finish}){
    const {id,title,seconds}=film;
    const i=ids.indexOf(id),prev=ids[i-1],next=ids[i+1];
    document.getElementById('nav-animation').href='#/animation/'+id;
    document.querySelector('#nav-ep').href='#/ep/'+id;
    const jump=(ep,play=false)=>{
      if(!ep)return;
      if(ep===id){replay();return;}
      playOnOpen=play?kind+'/'+ep:null;
      location.hash='#/'+kind+'/'+ep;
    };
    view.innerHTML=`<section class="ep-head bk-head">
      <p class="eyebrow">${part}</p><h1>${epName(id)} 「${esc(title)}」</h1>
      <span class="feat-pill">${Feat.icon(id)}<span>${esc(blank)} · ${esc(Feat.label(id))}</span></span>
      <a class="mc-switch" href="#/ep/${id}">웹툰으로 보기</a>
      <p class="bk-focus">${focus}</p>
    </section>
    <article class="book mc">
      <div class="mc-stage">
        <video controls playsinline preload="metadata" aria-label="${label} ${esc(title)} 한국어 자막 포함"
          poster="${kind}/poster${id}.jpg" src="https://video.studydev.com/vibe-blanks/ep${id}.mp4"></video>
        <p role="alert" hidden>영상을 불러오지 못했습니다. <a href="https://video.studydev.com/vibe-blanks/ep${id}.mp4" download>MP4 저장</a></p>
      </div>
      <section hidden class="mc-summary" tabindex="-1" aria-label="${epName(id)} 정리와 실습"></section>
      <div class="bk-bar">
        <button type="button" class="bk-nav mc-prev" ${prev?'':'disabled'}>‹ 이전 화</button>
        <span class="bk-mid">
          <button type="button" class="bk-play mc-play" aria-pressed="false"><span class="ic">▶</span><span class="tx">재생</span></button>
          <label class="bk-rate">속도 <input type="range" min="0.75" max="2" step="0.05" aria-label="재생 속도"><output></output></label>
          <span class="bk-count"></span>
        </span>
        <button type="button" class="bk-nav mc-next" ${next?'':'disabled'}>다음 화 ›</button>
      </div>
      <div class="bk-progress" aria-hidden="true"><i></i></div>
      <nav class="bk-toc" aria-label="${label} 회차">${ids.map(e=>`<button type="button" data-film="${e}" aria-current="${id===e}">${epName(e)}</button>`).join('')}</nav>
    </article>`;
    const $=sel=>view.querySelector(sel);
    const video=$('.mc video'),stage=$('.mc-stage'),summary=$('.mc-summary');
    const play=$('.mc-play'),speed=$('.bk-rate input'),output=$('.bk-rate output');
    const update=()=>{
      if(!video.isConnected)return;
      const on=!video.paused&&!video.ended;
      play.setAttribute('aria-pressed',String(on));
      play.querySelector('.ic').textContent=on?'❚❚':'▶';
      play.querySelector('.tx').textContent=stage.hidden?'다시 보기':on?'멈춤':'재생';
      $('.bk-count').textContent=stamp(video.currentTime)+' / '+stamp(seconds);
      $('.bk-progress i').style.width=Math.min(100,100*video.currentTime/seconds)+'%';
    };
    function setSpeed(value){
      speed.value=value;
      output.textContent=Number(value).toFixed(2).replace(/0$/,'')+'×';
      video.defaultPlaybackRate=video.playbackRate=Number(value);
    }
    function start(){
      video.play().catch(()=>{if(video.error&&video.isConnected)stage.querySelector('p').hidden=false;});
    }
    function replay(){
      stage.hidden=false;summary.hidden=true;
      video.currentTime=0;update();start();
      stage.scrollIntoView({block:'nearest'});
    }
    speed.oninput=()=>{player.setRate(speed.value);setSpeed(speed.value);};
    video.onratechange=()=>{
      if(!video.isConnected||video.playbackRate===Number(speed.value))return;
      const rate=Math.max(.75,Math.min(2,video.playbackRate));
      setSpeed(rate);player.setRate(rate);
    };
    play.onclick=()=>stage.hidden?replay():video.paused?start():video.pause();
    $('.mc-prev').onclick=()=>jump(prev,!video.paused);
    $('.mc-next').onclick=()=>jump(next,!video.paused||stage.hidden);
    for(const b of view.querySelectorAll('[data-film]'))b.onclick=()=>jump(b.dataset.film,!video.paused);
    video.onplay=video.onpause=video.ontimeupdate=update;
    video.onerror=()=>{stage.querySelector('p').hidden=false;};
    video.onended=()=>{
      if(!video.isConnected)return;
      if(document.fullscreenElement===video)document.exitFullscreen().catch(()=>{});
      if(video.webkitDisplayingFullscreen)video.webkitExitFullscreen?.();
      const [left,right]=finish();
      summary.innerHTML=`<div class="end-l">${left}</div><div class="end-r">${right}</div>`;
      const go=summary.querySelector('[data-mc-next]');
      if(go){if(next)go.onclick=()=>jump(next,true);else go.hidden=true;}
      stage.hidden=true;summary.hidden=false;update();
      summary.focus({preventScroll:true});summary.scrollIntoView({block:'start'});
    };
    setSpeed(player.rate());update();
    if(playOnOpen===kind+'/'+id)start();
    playOnOpen=null;
  }
  document.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.target.closest('video,button,a,input,textarea,select')||!document.querySelector('#drawer').hidden)return;
    const btn=document.querySelector('.mc-play');
    if(btn){e.preventDefault();btn.click();}
  });
})();
