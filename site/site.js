// 조립된 사이트: 표지 → 웹툰 한 화 → (도현의 노트) → 실습 → 다음 화. 주소는 #/… 로 나눈다(파일로 열어도 동작).
// 진행(읽은 화, 마친 실습)은 이 브라우저에만 저장한다(localStorage, 없으면 저장 없이 동작).
(function () {
const animation = window.AnimationPlayer;
const EPS = ['1', '2', '3', '4', '5', '6', '7', '8', 'E'];
const PART = {1: '1부 이어 가기', 2: '1부 이어 가기', 3: '1부 이어 가기', 4: '1부 이어 가기', 5: '2부 넓혀 가기', 6: '2부 넓혀 가기', 7: '2부 넓혀 가기', 8: '2부 넓혀 가기', E: '에필로그'};
const FEATURE = Object.fromEntries(Comic.BLANKS.map(([, f], i) => [String(i + 1), f]).concat([['E', 'Release']]));
const epName = ep => ep === 'E' ? '에필로그' : `${ep}화`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const blankName = ep => Comic.TITLE[ep][1].replace(/^빈칸 \d · /, '');
const labOf = ep => LABS.find(L => L.ep === ep);
const noteOf = ep => NOTES.find(n => n.ep === ep);

// 그림: 원본 PNG 경로 → 웹용 WebP 사본
const ASSET = p => 'img/' + p.replace(/^\.\.\/art\//, '').replace(/\.png$/, '.webp');
Comic.setAsset(ASSET); Cards.setAsset(ASSET); Notes.setAsset(ASSET);
Cards.setNoteLink(ep => `#/note/${ep}`); Notes.setLabLink(id => `#/lab/${id}`);
Cards.bindCopy();
Flow.setAsset(ASSET); Flow.setNoteLink(ep => `#/note/${ep}`);
window.onFlowDone = id => mark('labs', id);
const pill = () => { const v = Course.overall(); document.getElementById('prog-pct').textContent = v + '%'; document.getElementById('prog-bar').style.width = v + '%'; };
window.onCourseChange = pill;
const toolSel = document.getElementById('tool');
toolSel.value = Flow.tool(); toolSel.addEventListener('change', () => Flow.setTool(toolSel.value));

// 진행 저장
const KEY = 'vibe-blanks:v1';
const EMPTY = () => ({read: [], labs: [], work: {}, egg: 0, quiz: 0, prep: []});
const load = () => { try { return Object.assign(EMPTY(), JSON.parse(localStorage.getItem(KEY))); } catch { return EMPTY(); } };
const save = st => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 읽기는 된다 */ } };
let state = load();
const isRead = ep => state.read.includes(ep);
function mark(kind, id, on = true) {
  const set = new Set(state[kind]); on ? set.add(id) : set.delete(id);
  state = {...state, [kind]: [...set]}; save(state); dots();
}

function dots() {
  const format = location.hash.startsWith('#/animation/') ? 'animation' : 'ep';
  document.getElementById('dots').innerHTML = EPS.map(ep => `<a href="#/${format}/${ep}" class="dot ${isRead(ep) ? 'on' : ''} ${ep === 'E' ? 'plus' : ''}" title="${esc(Comic.TITLE[ep][1])}${isRead(ep) ? ' — 채움' : ''}"><span>${ep === 'E' ? '+' : ep}</span></a>`).join('');
}

// ── 화면들 ──
const CAST = [
  ['seoyun', '서윤', '28세, 회사 기획자. 코딩은 배운 적 없다. 늘 "어디 갈지 정하는 사람".', '주인공. 곤란을 겪고, 묻고, AI 에게 시키고, 정한다'],
  ['dohyun', '도현', '28세, 서윤의 대학 때부터 절친. 웹 개발자 7년 차.', '쉬운 비유로 방법만 알려 준다. 코드는 대신 만들지 않는다'],
  ['sua', '수아', '28세, 아이디어가 많고 사진과 분위기를 중요하게 본다.', '기능 요청 담당. "사진도!", "비 오면 실내만"'],
  ['junho', '준호', '29세, 행동파. 이번 여행의 총무. 늘 휴대폰으로 써 본다.', '버그 제보 담당. "제주 누르면 텅 비어"'],
  ['ai', 'AI', '서윤이 쓰는 AI 코딩 도구. Copilot·Claude Code·Codex 중 무엇이든.', '서윤의 말을 듣고 실제로 일한다'],
];
function home() {
  const blank = ep => `<a class="blk ${isRead(ep) ? 'on' : ''} ${ep === 'E' ? 'plus' : ''}" href="#/ep/${ep}">
      <span class="no">${Feat.icon(ep)}</span><span class="nm">${esc(blankName(ep))}</span><span class="fn">${esc(Feat.label(ep))}</span>
      <span class="ep">${epName(ep)} 「${esc(Comic.TITLE[ep][0])}」</span>${isRead(ep) ? '<span class="ok">✓ 채움</span>' : ''}</a>`;
  const next = EPS.find(e => !isRead(e)) || '1';
  const quote = (LINES['3-8'] || []).find(b => b.k === 'say') || {t: ''};
  return `<section class="overview-hero">
      <div class="hero-editorial"><p class="eyebrow"><i></i>바이브 코딩, 그다음</p>
        <h1>바이브 코딩의<br><span>빈칸</span></h1>
        <div class="hero-copy"><p>AI 에게 말로 앱을 만드는 건 이제 어렵지 않습니다.</p><p>그런데 바이브 코딩에는 아무도 말해 주지 않는 빈칸이 있습니다.</p>
          <p>잘 되던 버전이 사라지고, 파일은 집 PC 에만 있고, 대화창을 새로 열면 AI 는 어제 일을 모릅니다.</p>
          <p>「주말 어디갈까」를 만드는 서윤의 열흘을 웹툰과 애니메이션으로 따라가 보세요.</p></div>
        <div class="hero-actions"><a class="primary" href="#/ep/${next}">웹툰 ${state.read.length ? '이어서 읽기' : '1화부터 읽기'}</a><a class="ghost" href="#/animation/${next}">▶ 애니메이션 ${epName(next)} 보기</a><a class="ghost" href="#/prep">워크숍 전 준비</a><a class="ghost" href="#/labs">실습 바로 하기</a></div>
        <p class="hero-note">책장처럼 넘기며 웹툰 한 화를 읽고, 그 화의 실습을 내 AI 도구로 따라 합니다. 혼자서 할 수 있게 짰습니다.</p></div>
      <figure class="hero-webtoon"><img src="img/cut/ep3-08.webp" alt="브런치 식당에서 각자 휴대폰으로 앱을 여는 네 친구"><figcaption><b>“${esc(quote.t.replace(/\n/g, ' '))}”</b><span>친구의 한마디가 다음 기능이 된다.</span></figcaption></figure>
    </section>
    <section class="outcome-band"><span>이 웹툰에서 따라갈 것</span><b>나 혼자 쓰던 앱</b><i aria-hidden="true">→</i><b>어디서든 이어 가고, 함께 쓰고, AI 여럿과 키우는 서비스</b><em>DB 없이 · JSON · Pages</em></section>
    <section class="sect work-dict"><h2>회사 말로 바꾸면 <small>GitHub 말이 낯설면 이 표부터</small></h2>
      <div class="wd-grid">${WORK.DICT.map(([k, en, w, d]) => `<div class="wd"><b>${esc(k)}</b><i aria-hidden="true">=</i><span class="w">${esc(w)}</span><small>${esc(d)}</small></div>`).join('')}</div>
      <p class="wd-ex">예: <b>최종_최종_진짜최종.pptx</b> 를 만드는 대신 커밋 메모로 버전을 남기고, 메일로 파일을 돌리는 대신 공유 링크(Pages)를 보낸다.</p></section>
    <section class="sect"><h2>빈칸 여덟 개 <small>${state.read.length ? `${state.read.filter(e => e !== 'E').length} / 8 채움` : '화를 읽을 때마다 하나씩 채워집니다'}</small></h2>
      <p class="part-lbl">1부 이어 가기 — 일이 끊기는 빈칸</p><div class="blks">${['1', '2', '3', '4'].map(blank).join('')}</div>
      <p class="part-lbl">2부 넓혀 가기 — 혼자서는 좁은 빈칸</p><div class="blks">${['5', '6', '7', '8'].map(blank).join('')}</div>
      <div class="blks one">${blank('E')}</div></section>
    <section class="sect"><h2>등장인물</h2><div class="cast">${CAST.map(([k, n, who, role]) => `<div class="person${k === 'seoyun' ? ' me' : ''}">${k === 'seoyun' ? '<span class="me-tag">실습하는 나 = 서윤</span>' : ''}${k === 'ai' ? '<span class="face ai">✦</span>' : `<img class="face" style="--c:var(--${k})" src="img/ref/char-${k}-face.webp" alt="">`}<div><b>${n}</b><p>${esc(who)}</p><small>${esc(role)}</small></div></div>`).join('')}</div>
      <p class="motto">방법은 도현이, 손은 AI 가, 결정은 서윤이.</p></section>
    <section class="sect how"><h2>이렇게 진행해요</h2><ol class="how-steps"><li><span>01</span><b>웹툰 한 화</b>약 2분. 서윤이 바이브 코딩으로 앱을 만들다 막힌 순간과, 그걸 풀어 가는 이야기</li><li><span>02</span><b>직접 해 보기</b>서윤이 바이브 코딩하듯 나도 AI 도구에게 따라서 해 보기</li><li><span>03</span><b>📒 도현의 GitHub Tips</b>현업 개발자 도현이 정리한 정확한 개념과 실무 팁</li></ol>
      <p><a href="#/labs">실습 전체와 120분 시간표 →</a></p></section>`;
}

// ── 웹툰 책장: 한 쪽 = 컷 하나. 넓은 화면은 두 쪽 펼침(가운데를 축으로 3D 로 넘어감), 좁은 화면은 한 쪽씩 ──
// 책 하나에 모든 화가 이어진다: 화마다 컷 8개 + 끝 펼침면(왼쪽: 이번 화에서 채운 빈칸·도현의 노트, 오른쪽: 직접 해 보기)
const ITEMS = EPS.flatMap(ep => [...SHOTS.filter(s => s.id.split('-')[0] === ep).map(s => ({ep, kind: 'cut', s})), {ep, kind: 'end-l'}, {ep, kind: 'end-r'}]);
const blankBox = ep => `<i>${ep === 'E' ? '+' : ep}</i>`;
// 회사 말 한 줄(커밋 = 저장 + 메모)과 "내 업무라면 어디에 쓸까?" 한 줄 쓰기(내 기록에 모인다)
const workLine = ep => `<p class="end-work"><b>회사 말로</b>${WORK.FOCUS[ep].work.map(k => { const w = WORK.word(k); return `${esc(w[0])} = ${esc(w[2])}`; }).join(' · ')}</p>`;
const myWork = ep => `<label class="end-mine"><span>✍️ 내 업무라면 어디에 쓸까?</span><input data-work="${ep}" value="${esc(state.work[ep] || '')}" placeholder="예: ${esc(WORK.FOCUS[ep].example)}" maxlength="120"></label>`;
document.addEventListener('input', e => {
  const w = e.target.closest('[data-work]'); if (!w) return;
  const work = {...state.work}; w.value.trim() ? (work[w.dataset.work] = w.value) : delete work[w.dataset.work];
  state = {...state, work}; save(state);
});
function endLeft(ep) {
  const n = noteOf(ep);
  if (ep === 'E') return `<div class="end-in"><p class="end-k">에필로그 끝</p><p class="end-lbl">바이브 코딩의 빈칸, 다 채웠다</p>
    <div class="end-all">${EPS.map(e => `<span class="${isRead(e) || e === 'E' ? 'on' : ''}">${blankBox(e)}<b>${esc(blankName(e))}</b></span>`).join('')}</div>
    <button type="button" class="btn note-btn" data-open-note="E">📒 도현의 GitHub Tips — ${esc(n.title)}</button></div>`;
  return `<div class="end-in"><p class="end-k">${epName(ep)} 끝</p><p class="end-lbl">이번 화에서 채운 빈칸</p>
    <div class="end-blank"><i>${Feat.icon(ep)}</i><b>${esc(blankName(ep))}</b><small>${esc(Feat.label(ep))}</small></div>
    <figure class="end-say"><img src="img/ref/char-dohyun-face.webp" alt=""><blockquote>${esc(n.learned)}</blockquote></figure>
    ${workLine(ep)}${myWork(ep)}
    <button type="button" class="btn note-btn" data-open-note="${ep}">📒 도현의 GitHub Tips 펼치기</button></div>`;
}
function endRight(ep, video = false) {
  const L = labOf(ep), next = EPS[EPS.indexOf(ep) + 1];
  return `<div class="end-in"><p class="end-k">직접 해 보기 · ${esc(Feat.label(ep))}</p><h3>실습 ${L.id}<br>${esc(L.title)}</h3>
    <ol class="end-steps">${L.steps.map(s => `<li>${esc(s.t)}</li>`).join('')}</ol>
    <a class="btn primary" href="#/lab/${L.id}">실습 ${L.id} 시작 →</a>
    <p class="end-next">${next && video ? `<button type="button" class="btn" data-mc-next>▶ ${epName(next)} 바로 재생</button>` : next ? `실습을 마치면 다음 장으로 — ${epName(next)} 「${esc(Comic.TITLE[next][0])}」` : '<a href="#/">처음으로 — 다 채운 빈칸 보기</a>'}</p></div>`;
}
const pageHtml = (it, k) => `<section class="bk-page ${it.kind}" data-k="${k}" data-ep="${it.ep}" hidden>${it.kind === 'cut' ? Comic.panel(it.s) : it.kind === 'end-l' ? endLeft(it.ep) : endRight(it.ep)}<span class="bk-folio">${k + 1}</span></section>`;

function episodeFocus(ep) {
  const f = WORK.FOCUS[ep];
  return `<b>이번 화</b><span><small>개념</small>${esc(f.concept)}</span><span><small>할 일</small>${esc(f.act)}</span><span><small>보이는 결과</small>${esc(f.result)}</span>`;
}
function bookView() {
  return `<section class="ep-head bk-head"><p class="eyebrow" id="bk-part"></p><h1 id="bk-title"></h1><span class="feat-pill" id="bk-blank"></span><a class="mc-switch" id="bk-animation" href="#/animation/1">▶ 애니메이션으로 보기</a><p class="bk-focus" id="bk-focus"></p></section>
    <div class="book">
      <div class="bk-stage v-comic" id="bk-stage" tabindex="0" aria-roledescription="만화책" aria-label="웹툰. 왼쪽·오른쪽 화살표 키나 화면 왼쪽·오른쪽을 눌러 넘깁니다.">${ITEMS.map(pageHtml).join('')}</div>
      <div class="bk-bar"><button type="button" class="bk-nav" data-turn="-1"><span aria-hidden="true">‹</span> 앞 장</button><span class="bk-mid"><button type="button" class="bk-play" id="bk-play" aria-pressed="false" title="대사 듣기 (스페이스)"><span class="ic">▶</span><span class="tx">듣기</span></button><label class="bk-rate" title="재생 속도">속도 <input type="range" id="bk-rate" min="0.75" max="2" step="0.05"><output id="bk-rate-v"></output></label><span class="bk-count" id="bk-count" aria-live="polite"></span></span><button type="button" class="bk-nav" data-turn="1">다음 장 <span aria-hidden="true">›</span></button></div>
      <div class="bk-progress" aria-hidden="true"><i id="bk-progress"></i></div>
      <nav class="bk-toc" aria-label="화 목록">${EPS.map(e => `<button type="button" data-go="${e}">${e === 'E' ? '에필로그' : e + '화'}</button>`).join('')}</nav>
    </div>`;
}

const Book = (() => {
  const wide = matchMedia('(min-width: 900px)');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stage = null, pages = [], cur = 0, spread = true, flipping = null;
  const align = i => spread ? i - (i % 2) : i;
  const visible = i => (spread ? [i, i + 1] : [i]).filter(k => k < pages.length);
  const paint = () => { const v = visible(cur); pages.forEach((p, k) => { p.hidden = !v.includes(k); }); };
  function measure() {           // 숨은 쪽까지 말풍선 자리를 잡아 둔다(넘길 때 복제본이 바로 보이게)
    stage.classList.add('measuring'); Comic.layoutAll(stage); stage.classList.remove('measuring');
  }
  function settle() { if (!flipping) return; const f = flipping; flipping = null; f.anims.forEach(a => a.cancel()); f.leaf.remove(); }
  function mode() {
    settle();
    spread = wide.matches;
    stage.classList.toggle('spread', spread); stage.classList.toggle('single', !spread);
    pages.forEach((p, k) => { p.classList.toggle('slot-l', spread && k % 2 === 0); p.classList.toggle('slot-r', spread && k % 2 === 1); });
    cur = align(cur); paint(); measure(); meta();
  }
  function flip(from, to) {     // 이전 판(github-study)의 책장 넘김과 같은 방식
    const fwd = to > from, [a, b, c, d] = [from, from + 1, to, to + 1];
    const under = fwd ? [a, d] : [c, b];
    pages.forEach((p, k) => { p.hidden = !under.includes(k); });
    const leaf = document.createElement('div');
    leaf.className = `bk-leaf ${fwd ? 'leaf-r' : 'leaf-l'}`; leaf.inert = true; leaf.setAttribute('aria-hidden', 'true');
    const face = (k, back) => {
      const f = document.createElement('div'); f.className = `bk-face${back ? ' back' : ''}`;
      if (pages[k]) { const cl = pages[k].cloneNode(true); cl.hidden = false; cl.classList.remove('slot-l', 'slot-r'); f.append(cl); }
      const sh = document.createElement('i'); sh.className = 'bk-shade'; f.append(sh); return f;
    };
    const front = face(fwd ? b : a, false), back = face(fwd ? c : d, true);
    leaf.append(front, back); stage.append(leaf);
    const opt = {duration: 700, easing: 'cubic-bezier(.4, .05, .25, 1)'};
    const anims = [leaf.animate([{transform: 'rotateY(0deg)'}, {transform: `rotateY(${fwd ? -180 : 180}deg)`}], opt),
      front.lastChild.animate([{opacity: 0}, {opacity: .35}], opt), back.lastChild.animate([{opacity: .35}, {opacity: 0}], opt)];
    const f = {anims, leaf}; flipping = f;
    anims[0].onfinish = () => { if (flipping === f) { flipping = null; leaf.remove(); paint(); } };
  }
  function meta() {
    const v = visible(cur), ep = pages[cur].dataset.ep;
    document.getElementById('bk-animation').href = '#/animation/' + ep;
    document.getElementById('nav-animation').href = '#/animation/' + ep;
    document.getElementById('nav-ep').href = '#/ep/' + ep;
    document.getElementById('bk-part').textContent = PART[ep];
    document.getElementById('bk-title').textContent = `${epName(ep)} 「${Comic.TITLE[ep][0]}」`;
    document.getElementById('bk-blank').innerHTML = `${Feat.icon(ep)}<span>${esc(blankName(ep))} · ${esc(Feat.label(ep))}</span>`;
    document.getElementById('bk-focus').innerHTML = episodeFocus(ep);
    document.getElementById('bk-count').textContent = `${epName(ep)} · ${v.map(k => k + 1).join('–')} / ${pages.length}쪽`;
    document.getElementById('bk-progress').style.width = `${((v.at(-1) + 1) / pages.length) * 100}%`;
    document.querySelector('[data-turn="-1"]').disabled = cur === 0;
    document.querySelector('[data-turn="1"]').disabled = v.at(-1) >= pages.length - 1;
    for (const b of document.querySelectorAll('.bk-toc [data-go]')) b.setAttribute('aria-current', String(b.dataset.go === ep));
    document.title = `${epName(ep)} 「${Comic.TITLE[ep][0]}」 · 바이브 코딩의 빈칸`;
    try { history.replaceState(null, '', `#/ep/${ep}`); } catch { /* 파일로 열면 막힐 수 있음 */ }
    for (const k of v) if (pages[k].classList.contains('end-l')) mark('read', pages[k].dataset.ep);
    for (const k of visible(align(v.at(-1) + 1)).concat(v)) pages[k]?.querySelectorAll('img').forEach(im => { im.loading = 'eager'; });   // 다음 장 그림 미리 받기
  }
  function show(i, instant = false) {
    i = align(Math.max(0, Math.min(pages.length - 1, i)));
    if (i === cur && !instant) return;
    const from = cur; cur = i; settle();
    if (instant || reduce() || from === i) paint();
    else if (spread) flip(from, i);
    else { paint(); const p = pages[i]; p.classList.remove('turn-fwd', 'turn-back'); void p.offsetWidth; p.classList.add(i > from ? 'turn-fwd' : 'turn-back'); }
    meta();
    window.Player?.onPage();
  }
  const turn = d => { const before = cur; show(cur + d * (spread ? 2 : 1)); return cur !== before; };
  const openPages = () => visible(cur).map(k => pages[k]);
  function mount(view) {
    view.innerHTML = bookView(); view.dataset.view = 'book';
    stage = document.getElementById('bk-stage'); pages = [...stage.querySelectorAll('.bk-page')]; cur = 0;
    mode();
    document.fonts.ready.then(measure);
    stage.addEventListener('click', e => {
      if (e.target.closest('a, button, input, label')) return;
      const r = stage.getBoundingClientRect(); turn(e.clientX < r.left + r.width / 2 ? -1 : 1);
    });
    let sx = null;
    stage.addEventListener('pointerdown', e => { sx = e.target.closest('input') ? null : e.clientX; });
    stage.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { e.preventDefault(); turn(e.clientX < sx ? 1 : -1); } sx = null; });
    view.querySelector('.book').addEventListener('click', e => {
      const t = e.target.closest('[data-turn]'); if (t) turn(Number(t.dataset.turn));
      const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go, true);
    });
  }
  function go(ep, instant = true) { const i = pages.findIndex(p => p.dataset.ep === ep); if (i >= 0) show(i, instant); }
  wide.addEventListener('change', () => { if (stage?.isConnected) mode(); });
  let t = 0;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (stage?.isConnected) measure(); }, 150); });
  document.addEventListener('keydown', e => {
    if (!stage?.isConnected || !document.getElementById('drawer').hidden || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  });
  return {mount, go, turn, openPages, flipping: () => !!flipping, active: () => !!stage?.isConnected};
})();

// ── 대사 듣기: 펼친 쪽의 대사를 말풍선 순서대로 → 다 끝나면 다음 장으로 넘기며 이어서 ──
// 음성: Azure Speech MAI 음성(art/voice.mjs 배역·감정, node scripts/build-voice.mjs → site/audio/*.m4a, art/voice.data.js)
const Player = (() => {
  const audio = new Audio(); audio.preload = 'auto';
  const KEY = 'vibe-voice:v1';
  let rate = (() => { try { return Number(JSON.parse(localStorage.getItem(KEY))?.rate) || 1.2; } catch { return 1.2; } })();
  let playing = false, queue = [], idx = 0, timer = 0, lit = null, seq = 0, fromEnd = false;
  // 화 끝 오른쪽 쪽(실습 안내)에 자동으로 닿으면 멈춘다 — 실습하고 돌아와 다시 듣기. 그 쪽에서 듣기를 누르면 다음 화로 이어 간다
  const atLab = () => Book.openPages().some(pg => pg.classList.contains('end-r'));
  const btn = () => document.getElementById('bk-play');
  function ui() {
    const b = btn(); if (!b) return;
    b.setAttribute('aria-pressed', String(playing)); b.querySelector('.ic').textContent = playing ? '❚❚' : '▶'; b.querySelector('.tx').textContent = playing ? '멈춤' : '듣기';
    const r = document.getElementById('bk-rate'), v = document.getElementById('bk-rate-v');
    if (r) { r.value = rate; v.textContent = `${rate.toFixed(2).replace(/0$/, '')}×`; }
  }
  function light(el) { lit?.classList.remove('speaking'); lit = el; el?.classList.add('speaking'); }
  // 펼친 쪽들의 대사: 왼쪽 쪽 → 오른쪽 쪽, 컷 안에서는 말풍선 순서
  function build() {
    return Book.openPages().flatMap(pg => {
      const panel = pg.querySelector('.panel[data-id]'); if (!panel) return [];
      const bubs = panel.querySelectorAll('.bub');
      return (VOICE.clips[panel.dataset.id] || []).map((c, i) => c && {...c, el: bubs[i]}).filter(Boolean);
    });
  }
  function step() {
    clearTimeout(timer); light(null);
    if (!playing) return;
    if (idx >= queue.length) {      // 이 펼침면 끝 → 다음 장 (대사 없는 화 끝 쪽은 잠깐 머문다)
      if (atLab() && !fromEnd) { stop(); return; }
      timer = setTimeout(() => { if (playing && !Book.turn(1)) stop(); }, queue.length ? 450 / rate : 2600);
      return;
    }
    const c = queue[idx++], my = ++seq; light(c.el);
    let moved = false;
    const go = ms => { if (moved || my !== seq || !playing) return; moved = true; timer = setTimeout(step, ms); };
    // 소리를 못 내도(불러오기 실패·해독기 없음) 대사 길이만큼 말풍선을 밝혀 두고 다음으로 — 자동 재생이 막혔을 때만 멈춘다
    audio.onended = () => go(220 / rate);
    audio.onerror = () => go(c.d * 1000 / rate);
    audio.src = `audio/${c.f}`; audio.playbackRate = rate;
    audio.play().catch(err => { if (err?.name === 'NotAllowedError') stop(); else go(c.d * 1000 / rate); });
  }
  function start() { if (!Book.active()) return; playing = true; fromEnd = atLab(); ui(); queue = build(); idx = 0; step(); }
  function stop() { playing = false; seq++; clearTimeout(timer); audio.pause(); light(null); ui(); }
  function onPage() {             // 손으로 넘겨도, 자동으로 넘겨도 새 펼침면의 처음부터
    ui();
    if (!playing) return;
    fromEnd = false;
    seq++; clearTimeout(timer); audio.pause(); light(null);
    timer = setTimeout(() => { queue = build(); idx = 0; step(); }, Book.flipping() ? 760 : 120);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#bk-play')) playing ? stop() : start();
  });
  function setRate(value) {
    rate = Number(value); audio.playbackRate = rate; ui();
    try { localStorage.setItem(KEY, JSON.stringify({rate})); } catch { /* 저장 못 해도 된다 */ }
  }
  document.addEventListener('input', e => {
    if (e.target.id === 'bk-rate') setRate(e.target.value);
  });
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || !Book.active() || e.target.closest('input, textarea, select, button, a') || !document.getElementById('drawer').hidden) return;
    e.preventDefault(); playing ? stop() : start();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/ep/')) stop(); });
  return {start, stop, onPage, setRate, rate: () => rate, playing: () => playing, audio};
})();
window.Player = Player;

function labs() {
  const tile = L => `<a class="lab-tile ${L.required ? '' : 'opt'} ${state.labs.includes(L.id) ? 'done' : ''}" href="#/lab/${L.id}"><span class="big-n">${L.ep ? Feat.icon(L.ep) : '0'}</span>
    <span class="t"><small>실습 ${L.id} · ${L.ep ? esc(Feat.label(L.ep)) : '준비'}${L.required ? '' : ' · 선택'}${state.labs.includes(L.id) ? ' · ✓ 마침' : ''}</small><b>${esc(L.title)}</b><em>${esc(L.sum || '')}</em></span></a>`;
  return `<section class="labs-page"><p class="eyebrow"><i></i>실습</p><h1>웹툰 한 화, 실습 하나</h1>
      <p class="lead">서윤이 바이브 코딩하듯 나도 AI 도구에게 따라서 해 봅니다. 설치·로그인·작업 폴더는 워크숍 전에 집에서 — <a href="#/prep">사전 준비 페이지</a>에 그림으로 정리했습니다. 필수 실습만으로 120분 안에 끝나게 짰습니다.</p>
      <div class="lab-grid"><a class="lab-tile prep-tile ${WORK.PREP.steps.every(x => state.prep.includes(x.id)) ? 'done' : ''}" href="#/prep"><span class="big-n">🧭</span><span class="t"><small>시작 전 · 워크숍 전에 집에서 · ${WORK.PREP.steps.filter(x => state.prep.includes(x.id)).length} / ${WORK.PREP.steps.length}</small><b>사전 준비</b><em>① GitHub 준비 ② 내 노트북 PC — 계정·AI 도구·작업 폴더·git·로그인</em></span></a>${LABS.map(tile).join('')}</div>
      <div class="v-lab"><section class="plan">${Cards.plan().replace(/<div class="toc">[\s\S]*$/, '')}</section></div></section>`;
}

// Tips 맨 위: 회사 말로 하면 + 내 업무 예시
const workBox = ep => { const f = WORK.FOCUS[ep]; return `<aside class="work-box"><b>🏢 회사 말로 하면</b><p>${f.work.map(k => { const w = WORK.word(k); return `<span><b>${esc(w[0])}</b> = ${esc(w[2])} <small>${esc(w[3])}</small></span>`; }).join('')}</p><p class="ex">내 업무라면 — ${esc(state.work[ep] || f.example)}${state.work[ep] ? ' <small>(내가 쓴 것)</small>' : ' <small>(예시)</small>'}</p></aside>`; };
// 도현의 GitHub Tips: 다른 코스 화면처럼 왼쪽 목록(1~8화 + 에필로그) + 오른쪽 본문
function notePage(ep) {
  const items = EPS.map(e => { const n = noteOf(e); return `<li><a class="${e === ep ? 'on' : ''}" href="#/note/${e}" ${e === ep ? 'aria-current="page"' : ''}><span class="note-ic">${Feat.icon(e)}</span><span><small>${e === 'E' ? '에필로그' : e + '화'} · ${esc(n.feat)}</small><b>${esc(n.title)}</b></span></a></li>`; }).join('');
  return `<div class="v-course"><div class="cr-wrap note-wrap"><aside class="cr-side"><a class="cr-back" href="#/ep/${ep}">← ${epName(ep)} 웹툰으로</a><h2>도현의 GitHub Tips</h2>
      <ol class="cr-lessons note-list">${items}</ol></aside>
    <main class="cr-main">${workBox(ep)}<div class="v-note">${Notes.note(noteOf(ep))}</div></main></div></div>`;
}

// ── 노트 서랍 ──
const drawer = document.getElementById('drawer'), scrim = document.getElementById('scrim');
let lastFocus = null;
function openNote(ep) {
  document.getElementById('drawer-body').innerHTML = workBox(ep) + Notes.note(noteOf(ep));
  lastFocus = document.activeElement;
  drawer.hidden = scrim.hidden = false; document.body.classList.add('noscroll');
  document.getElementById('drawer-close').focus();
}
function closeNote() {
  if (drawer.hidden) return;
  drawer.hidden = scrim.hidden = true; document.body.classList.remove('noscroll');
  lastFocus?.focus?.();
}
document.getElementById('drawer-close').addEventListener('click', closeNote);
scrim.addEventListener('click', closeNote);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNote(); });
document.addEventListener('click', e => {
  const n = e.target.closest('[data-open-note], a[data-note]');
  if (n) { e.preventDefault(); openNote(n.dataset.openNote || n.dataset.note); return; }
  const d = null && e.target.closest('[data-lab-done]');
  if (d) { const id = d.dataset.labDone, on = !state.labs.includes(id); mark('labs', id, on); d.classList.toggle('done', on); d.textContent = on ? '✓ 마쳤어요' : '실습을 마쳤어요'; }
});

// ── 주소 ──
function setView(v) {
  document.body.dataset.view = v;
  const on = {intro: 'nav-intro', gallery: 'nav-gallery', prep: 'nav-prep', book: 'nav-ep', animation: 'nav-animation', lab: 'nav-lab', labs: 'nav-lab', flow: 'nav-lab', basics: 'nav-basics', note: 'nav-note', badges: 'nav-badges', record: 'nav-record'}[v];
  for (const a of document.querySelectorAll('.main-nav a')) a.setAttribute('aria-current', String(a.id === on));
}
function route() {
  closeNote();
  const [, kind = '', id = ''] = (location.hash.match(/^#\/([a-z]+)(?:\/([\w-]+))?/) || []);
  const view = document.getElementById('view');
  view.querySelector('video')?.pause();
  const film = kind === 'animation' && animation.episode(id);
  let title = '바이브 코딩의 빈칸';
  if (kind === 'ep' && EPS.includes(id)) {
    if (!Book.active()) { Book.mount(view); window.scrollTo(0, 0); }
    Book.go(id); dots(); setView('book'); return;
  }
  view.dataset.view = '';
  if (kind === 'lab' && id === '0') { location.replace('#/prep'); return; }   // 예전 실습 0 은 사전 준비로 합쳤다(2026-12-12)
  if (kind === 'flow' && LABS.some(L => L.id === id)) { location.replace(`#/lab/${id}`); return; }   // 예전 주소: 실습 화면은 하나로 합쳤다(2026-12-02)
  if (film) {
    title = `${animation.label} ${epName(id)} 「${film.title}」 · ${title}`;
    animation.mount(view, film, {
      part: PART[id], epName, focus: episodeFocus(id), blank: blankName(id), player: Player,
      finish: () => { mark('read', id); return [endLeft(id), endRight(id, true)]; }
    });
  }
  else if (kind === 'lab' && LABS.some(L => L.id === id)) { view.innerHTML = Flow.view(id); Flow.mount(view, id); title = `실습 ${id} · ${LABS.find(L => L.id === id).title}`; }
  else if (kind === 'labs') { view.innerHTML = labs(); title = `바이브 코딩 실습 · ${title}`; }
  else if (kind === 'intro') { view.innerHTML = introPage(); view.querySelector('#intro-full').onclick = () => view.querySelector('#intro-deck').requestFullscreen?.(); title = `소개 · ${title}`; }
  else if (kind === 'prep') { view.innerHTML = prepPage(); title = `사전 준비 · ${title}`; }
  else if (kind === 'gallery') { loadGallery(view); title = `갤러리 · ${title}`; }
  else if (kind === 'basics' && id && Course.has('basics', id)) { Course.lesson(view, 'basics', id); title = `${Course.title('basics', id)} · GitHub 직접 익히기`; }
  else if (kind === 'basics') { Course.home(view, 'basics'); title = `GitHub 직접 익히기 · ${title}`; }
  else if (kind === 'badges') { Course.badges(view); title = `뱃지 · ${title}`; }
  else if (kind === 'record') { Course.record(view); recordExtra(view); title = `내 기록 · ${title}`; }
  else if (kind === 'quest') { if (!state.egg) { location.replace('#/'); return; } view.innerHTML = Quest.view(); title = `숨은 도전 과제 · ${title}`; }
  else if (kind === 'note' && noteOf(id)) { view.innerHTML = notePage(id); { const l = view.querySelector('.note-list'), a = l && l.querySelector('a.on'); if (a && l.scrollWidth > l.clientWidth) l.scrollLeft = a.parentElement.offsetLeft - l.offsetLeft - 8; } title = `도현의 GitHub Tips · ${noteOf(id).title}`; }
  else view.innerHTML = home();
  document.title = title;
  setView(film ? kind : ['lab', 'labs', 'flow', 'basics', 'badges', 'record', 'note', 'quest', 'intro', 'prep', 'gallery'].includes(kind) ? kind : 'home'); pill();
  if (location.hash !== '' && location.hash !== '#/') { window.scrollTo(0, 0); view.focus({preventScroll: true}); }
  dots();
}
// ── 소개(#/intro): 슬라이드는 따로 만든 한 파일(intro.html, 그림 내장)이라 iframe 으로 띄운다 ──
function introPage() {
  return `<section class="intro-page"><div class="intro-h"><div><p class="eyebrow">처음 오셨다면 여기부터</p><h1>바이브 코딩의 빈칸 소개</h1><p class="lead">사이트 구성과 쓰는 법, 실습 흐름을 슬라이드로 먼저 봅니다. 슬라이드를 한 번 누른 뒤 ← → 로 넘깁니다.</p></div><div class="intro-act"><button type="button" class="btn" id="intro-full">전체 화면</button><a class="ghost" href="intro.html" target="_blank" rel="noopener">새 창으로 열기 ↗</a></div></div><div class="intro-frame"><iframe id="intro-deck" src="intro.html" title="바이브 코딩의 빈칸 소개 슬라이드" allow="fullscreen" allowfullscreen></iframe></div><p class="intro-next"><a class="primary" href="#/prep">사전 준비로 →</a></p></section>`;
}
// ── 사전 준비(#/prep): 처음 GitHub 을 쓰는 사람 기준, 단계마다 이유 · 직접/AI 에게 · 하는 법 · 이게 보이면 완료 ──
function prepPage() {
  const P = WORK.PREP, done = new Set(state.prep), n = P.steps.length, d = P.steps.filter(x => done.has(x.id)).length, min = P.steps.reduce((a, x) => a + x.min, 0);
  const no = new Map(P.steps.map((x, i) => [x.id, i + 1]));
  const who = x => x.who === 'ai' ? '<span class="pw ai">🤖 AI 에게 맡기고 승인</span>' : '<span class="pw me">✋ 직접</span>';
  const pm = x => `<button type="button" class="pm ${done.has(x.id) ? 'on' : ''} ${x.who}" data-prep-go="${x.id}"><span class="pm-ic">${x.icon}</span><b>${no.get(x.id)}. ${esc(x.t.split(' — ')[0])}</b><small>${x.who === 'ai' ? 'AI 에게' : '직접'}${x.min ? ` · ${x.min}분` : ''}${done.has(x.id) ? ' · ✓' : ''}</small></button>`;
  const partOf = id => P.steps.filter(x => x.part === id);
  const map = P.parts.map(([id, t, sub], k) => { const S = partOf(id), dd = S.filter(x => done.has(x.id)).length;
    return `<div class="pmap-part"><p class="pmap-h"><span>${k + 1}</span><b>${esc(t)}</b><small>${esc(sub)} · ${dd} / ${S.length}</small></p><div class="pmap-row">${S.map(pm).join('<i class="pm-arr" aria-hidden="true">→</i>')}</div></div>`; }).join('');
  const shot = ([src, alt]) => `<figure class="pt-shot"><a href="${src}" target="_blank" rel="noopener" title="크게 보기"><img src="${src}" alt="${esc(alt)}"></a></figure>`;
  const tools = x => x.tools ? `<div class="ps-tools">${x.tools.map(T => `<div class="pt ${T.img ? 'has-img' : ''}"><div class="pt-t"><b>${esc(T.name)}</b><ol>${T.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol></div>${T.img ? `<div class="pt-imgs">${T.img0 ? shot(T.img0) : ''}${shot(T.img)}<small>예시 화면 · 누르면 크게</small></div>` : ''}</div>`).join('')}</div>` : '';
  const step = x => `<section class="ps ${done.has(x.id) ? 'done' : ''}" id="prep-${x.id}">
      <div class="ps-n"><span>${x.icon}</span><b>${no.get(x.id)}</b></div>
      <div class="ps-b"><div class="ps-h"><h2>${esc(x.t)}</h2>${who(x)}${x.min ? `<span class="pmin">약 ${x.min}분</span>` : ''}</div>
        <p class="ps-why"><b>왜?</b> ${esc(x.why)}</p>
        ${x.choices ? `<div class="ps-choice">${x.choices.map(([a, b], k) => `<div class="${k === 0 ? 'rec' : ''}"><b>${esc(a)}</b><small>${esc(b)}</small></div>`).join('')}</div>` : ''}
        ${tools(x)}
        ${x.ask ? `<div class="v-flow"><div class="msg me"><div class="who">나 → AI 도구에 이렇게</div><div class="body">${esc(x.ask)}</div><button type="button" class="copy" data-copy="${esc(x.ask)}">복사</button></div></div>` : ''}
        ${x.how ? `<ol class="ps-how">${x.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}
        <div class="ps-foot">${x.link ? `<a class="btn" href="${esc(x.link[1])}" target="_blank" rel="noopener">${esc(x.link[0])} ↗</a>` : ''}<label class="ps-done"><input type="checkbox" data-prep="${x.id}" ${done.has(x.id) ? 'checked' : ''}><span><b>이게 보이면 완료</b> ${esc(x.done)}</span></label></div></div></section>`;
  const parts = P.parts.map(([id, t, sub], k) => `<h2 class="prep-part" id="prep-part-${id}"><span>${k + 1}</span>${esc(t)}<small>${esc(sub)}</small></h2>${partOf(id).map(step).join('')}`).join('');
  return `<div class="prep">
    <section class="prep-hero"><div><p class="eyebrow"><i></i>워크숍 전, 집에서</p><h1>사전 준비 <span>약 ${Math.ceil(min / 10) * 10}분</span></h1>
      <p class="lead">개발자가 아니어도 괜찮아요. <b>GitHub 을 처음 쓰는 분</b>을 기준으로 썼습니다. 두 파트예요 — <b>① GitHub 준비</b>(브라우저)와 <b>② 내 노트북 PC</b>. 직접 해야 하는 것은 ✋, AI 도구에게 맡기면 되는 것은 🤖 표시예요.</p>
      <p class="prep-why">💡 ${esc(P.why)}</p></div>
      <div class="prep-prog"><small>준비 진행</small><b>${d} / ${n}</b><span class="pb"><i style="width:${Math.round(d / n * 100)}%"></i></span><em>${d === n ? '준비 끝! 워크숍에서 만나요 🎉' : '끝낸 단계는 아래에서 체크하세요'}</em></div></section>
    <nav class="prep-map" aria-label="준비 순서">${map}</nav>
    <div class="prep-legend"><span class="pw me">✋ 직접</span> 계정·비밀번호·허용처럼 내가 해야 하는 것 <span class="pw ai">🤖 AI 에게 맡기고 승인</span> 요청 문구를 복사해 AI 도구에 붙여 넣고, AI 가 하려는 일을 읽고 허용</div>
    ${parts}
    <section class="ps stuck"><div class="ps-n"><span>🧯</span></div><div class="ps-b"><h2>막혔을 때</h2><dl>${P.stuck.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div></section>
    <p class="prep-next">${d === n ? '<a class="btn primary" href="#/ep/1">준비 끝 — 웹툰 1화 미리 보기 →</a>' : ''}<a class="btn" href="#/labs">실습 전체 보기</a><a class="btn" href="#/lab/1">실습 1 미리 보기</a></p></div>`;
}
document.addEventListener('click', e => { const g = e.target.closest('[data-prep-go]'); if (g) document.getElementById(`prep-${g.dataset.prepGo}`)?.scrollIntoView({block: 'start', behavior: 'smooth'}); });
document.addEventListener('change', e => {
  const c = e.target.closest('[data-prep]'); if (!c) return;
  const set = new Set(state.prep); c.checked ? set.add(c.dataset.prep) : set.delete(c.dataset.prep);
  state = {...state, prep: [...set]}; save(state);
  const y = scrollY; document.getElementById('view').innerHTML = prepPage(); scrollTo(0, y);
});

// ── 갤러리(#/gallery): 배포 Actions 가 열린 결과물·도전 과제 이슈를 모아 만든 site/gallery.js 를 그때그때 불러온다 ──
function galleryPage(G) {
  const items = (G && G.items) || [], apps = items.filter(x => x.kind === 'app'), games = items.filter(x => x.kind === 'quest');
  const day = s => { try { return new Date(s).toLocaleString('ko-KR', {month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit'}); } catch { return ''; } };
  const card = x => `<article class="gl-card"><h3>${esc(x.name)}</h3>${x.region ? `<p class="gl-region">📍 ${esc(x.region)}</p>` : ''}${x.devices?.length ? `<p class="gl-region">📱 ${x.devices.map(esc).join(' · ')}</p>` : ''}
      <p class="gl-about">${esc(x.about)}</p><p class="gl-links"><a class="btn primary" href="${esc(x.url)}" target="_blank" rel="noopener">열어 보기 ↗</a>${x.repo ? `<a class="btn" href="${esc(x.repo)}" target="_blank" rel="noopener">저장소</a>` : ''}</p>
      <p class="gl-by">@${esc(x.user)} · #${x.n}</p></article>`;
  return `<div class="gallery"><section class="prep-hero gl-hero"><div><p class="eyebrow"><i></i>모두의 결과물</p><h1>갤러리 <span>${apps.length}개</span></h1>
      <p class="lead">같은 요청 문구로 시작해도 고른 지역·여행지·디자인은 사람마다 다릅니다. 다 만들었으면 공개 주소를 올려 보세요.</p></div>
      <div class="prep-prog"><small>내 결과물</small><a class="btn primary" href="${esc(WORK.QUEST.showcase)}" target="_blank" rel="noopener">내 결과물 올리기 ↗</a><em>이슈 양식으로 올리면 몇 분 뒤 여기에 실려요. 공개 이슈예요.</em></div></section>
    ${G === null ? '<p class="hint gl-empty">갤러리를 불러오지 못했어요. 잠시 뒤 새로 고쳐 주세요.</p>' : apps.length ? `<div class="gl-grid">${apps.map(card).join('')}</div>` : '<p class="hint gl-empty">아직 올라온 결과물이 없어요. 첫 번째가 되어 보세요!</p>'}
    ${state.egg ? `<h2 class="gl-h">🏆 숨은 도전 과제 — 휴대폰 게임 <small>${games.length}개</small></h2>${games.length ? `<div class="gl-grid">${games.map(card).join('')}</div>` : '<p class="hint gl-empty">아직 제출한 게임이 없어요.</p>'}` : ''}
    <p class="hint gl-foot">${G && G.updated ? `마지막으로 모은 때: ${day(G.updated)}. ` : ''}공개 주소는 github.io 만 실어요. 내리고 싶으면 강사에게 말하면 이슈를 닫아 내려요.</p></div>`;
}
function loadGallery(view) {
  view.innerHTML = '<div class="gallery"><p class="hint gl-empty">갤러리를 불러오는 중…</p></div>';
  const sc = document.createElement('script'); sc.src = `gallery.js?t=${Date.now()}`;
  sc.onload = () => { if (location.hash.startsWith('#/gallery')) view.innerHTML = galleryPage(window.GALLERY || {items: []}); sc.remove(); };
  sc.onerror = () => { if (location.hash.startsWith('#/gallery')) view.innerHTML = galleryPage(null); sc.remove(); };
  document.head.append(sc);
}

// 내 기록: 화 끝에 쓴 "내 업무라면"과 실습의 내 앱 빈칸을 모아 보여 준다(기록 지우기 카드 앞)
function recordExtra(view) {
  const rows = EPS.filter(e => (state.work[e] || '').trim()).map(e => `<li><b>${epName(e)} · ${esc(WORK.FOCUS[e].work.map(k => WORK.word(k)[0]).join('·'))}</b><p>${esc(state.work[e])}</p></li>`).join('');
  const mine = Flow.mine(), vals = WORK.BLANKS.filter(([k]) => (mine[k] || '').trim()).map(([k, l]) => `<li><b>${esc(l)}</b><p>${esc(mine[k])}</p></li>`).join('');
  const html = `<section class="cr-card"><h3><span class="ic">🏢</span>내 업무라면 <small>화 끝마다 쓴 한 줄</small></h3>${rows ? `<ul class="cr-memos">${rows}</ul>` : '<p class="hint">웹툰 화 끝 쪽의 "내 업무라면 어디에 쓸까?"에 한 줄씩 쓰면 여기에 모여요.</p>'}</section>
    <section class="cr-card"><h3><span class="ic">✏️</span>내 앱 빈칸 <small>실습 요청 문구에 들어가는 값</small></h3>${vals ? `<ul class="cr-memos">${vals}</ul>` : '<p class="hint">아직 채운 빈칸이 없어요. 실습 화면의 "내 앱 빈칸"에서 채워요.</p>'}</section>`;
  const last = view.querySelector('.cr-main > .cr-card:last-of-type');
  last ? last.insertAdjacentHTML('beforebegin', html) : view.querySelector('.cr-main')?.insertAdjacentHTML('beforeend', html);
}

// ── 숨은 도전 과제: 로고를 3초 안에 10번 → 1차 관문(이름 ↔ 설명 잇기, 매번 섞음) → 2차 관문(휴대폰 웹 게임 → Pages → 이슈로 제출) ──
const Quest = (() => {
  let taps = [], pick = null;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function quiz() {
    const set = shuffle(WORK.QUIZ).slice(0, 6);
    return `<div class="qz" id="qz"><div class="qz-col"><p class="qz-h">기능 이름</p>${shuffle(set).map(q => `<button type="button" class="qz-n" data-qn="${esc(q.k)}">${esc(q.name)}</button>`).join('')}</div>
      <div class="qz-col"><p class="qz-h">설명 조각</p>${shuffle(set).map(q => `<button type="button" class="qz-d" data-qd="${esc(q.k)}">${esc(q.d)}</button>`).join('')}</div></div>
      <p class="hint" id="qz-msg" aria-live="polite">이름 하나를 누르고, 맞는 설명을 누르세요. 6쌍을 모두 이으면 2차 관문이 열립니다.</p>`;
  }
  function gate2() {
    const Q = WORK.QUEST;
    return `<section class="cr-card" id="gate2"><h3><span class="ic">📱</span>2차 관문 — 휴대폰으로 노는 웹 게임 <small>바이브 코딩 → 내 저장소 → Pages</small></h3>
      <p>바이브 코딩으로 <b>휴대폰 장치</b>(흔들기·기울기·진동·카메라 등)를 쓰는 웹 게임을 만들어 <b>내 저장소</b>에 올리고, <b>Pages</b> 로 배포해 휴대폰으로 플레이하세요.</p>
      <ol class="q-steps">${Q.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      <div class="v-flow"><div class="msg me"><div class="who">시작 요청 문구</div><div class="body">${esc(Q.prompt)}</div><button type="button" class="copy" data-copy="${esc(Q.prompt)}">복사</button></div></div>
      <details class="cr-more"><summary>💡 힌트 (막힐 때만)</summary><dl>${Q.hints.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>
      <p class="q-judge">🏆 ${esc(Q.judge)}</p>
      <p class="q-links"><a class="btn primary" href="${esc(Q.submit)}" target="_blank" rel="noopener">이슈 양식으로 제출하기 →</a><a class="btn" href="#/gallery">갤러리에서 다른 게임 보기</a></p>
      <p class="hint">제출한 이슈는 공개 저장소에 남아 누구나 볼 수 있어요. 공개 주소와 저장소 주소만 적고, 개인 정보는 적지 마세요.</p></section>`;
  }
  function view() {
    return `<div class="v-course quest"><div class="cr-wrap single"><main class="cr-main">
      <section class="cr-hero home"><div><p class="crumb">숨은 도전 과제</p><h1>찾았네요 🎉</h1><p class="goal">메뉴에 없는 숨은 도전 과제입니다. 관문 둘을 지나면 특별 상에 도전할 수 있어요.</p></div><div class="cr-badge ${state.quiz ? 'on' : ''}"><small>1차 관문</small><b class="pct">${state.quiz ? '통과' : '도전 중'}</b></div></section>
      <section class="cr-card"><h3><span class="ic">🧩</span>1차 관문 — 이름과 설명 잇기 <small>매번 다르게 섞여요</small></h3>${state.quiz ? '<p class="qz-ok">✓ 통과했어요. <button type="button" class="btn" data-qz-again>다시 풀기</button></p>' : quiz()}</section>
      ${state.quiz ? gate2() : '<section class="cr-card locked"><h3><span class="ic">🔒</span>2차 관문</h3><p class="hint">1차 관문을 지나면 열립니다.</p></section>'}
    </main></div></div>`;
  }
  function tap(e) {
    const now = Date.now(); taps = taps.filter(t => now - t < 3000).concat(now);
    const logo = e.currentTarget; logo.classList.remove('tap'); void logo.offsetWidth; logo.classList.add('tap');
    if (taps.length >= 10) { taps = []; state = {...state, egg: 1}; save(state); location.hash = '#/quest'; }
  }
  document.addEventListener('click', e => {
    const v = e.target.closest('.quest'); if (!v) return;
    if (e.target.closest('[data-qz-again]')) { state = {...state, quiz: 0}; save(state); v.outerHTML = view(); return; }
    const n = e.target.closest('[data-qn]:not(.ok)'), d = e.target.closest('[data-qd]:not(.ok)');
    if (n) { v.querySelectorAll('.qz-n.sel').forEach(b => b.classList.remove('sel')); n.classList.add('sel'); pick = n.dataset.qn; return; }
    if (d && pick) {
      const nb = v.querySelector(`.qz-n[data-qn="${CSS.escape(pick)}"]`), msg = v.querySelector('#qz-msg');
      if (d.dataset.qd === pick) {
        nb.classList.remove('sel'); nb.classList.add('ok'); d.classList.add('ok'); nb.disabled = d.disabled = true; pick = null;
        const left = v.querySelectorAll('.qz-n:not(.ok)').length;
        msg.textContent = left ? `맞았어요! ${left}쌍 남았어요.` : '모두 이었어요! 2차 관문이 열립니다.';
        if (!left) { state = {...state, quiz: 1}; save(state); setTimeout(() => { if (!v.isConnected) return; v.outerHTML = view(); document.getElementById('gate2')?.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 600); }
      } else { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); msg.textContent = '아쉬워요, 다른 설명을 골라 보세요.'; }
    }
  });
  document.getElementById('logo').addEventListener('click', tap);
  return {view};
})();

// 실습은 대화를 끝까지 펼치면 마친 것으로 친다(체크리스트 없음 — 2026-12-02 사용자). 뱃지·진행률도 여기서 켠다.
window.labsDone = () => state.labs;
window.onFlowDone = id => { if (!state.labs.includes(id)) { mark('labs', id); Course.complete('vibe', id); pill(); } };
window.addEventListener('hashchange', route);
route();
})();
