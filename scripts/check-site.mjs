// 조립된 사이트(site/index.html)를 실제 브라우저로 열어 모든 화면을 점검한다.
//   node scripts/check-site.mjs            → 넓은 화면(1280)·휴대폰(390) 두 폭에서
//   node scripts/check-site.mjs --shots    → 화면마다 찍은 그림을 site/.check/ 에 남김(사람이 눈으로 볼 때)
// 보는 것: 콘솔 오류, 깨진 그림, 가로 넘침, 웹툰 책장(화마다 컷·말풍선 수가 컷 목록·글과 같은지, 말풍선이 컷 밖으로 나가는지,
//         한 번에 펼쳐진 쪽 수 — 넓은 화면 2·휴대폰 1, 화 끝 쪽의 글이 넘치지 않는지), 카드·노트, 노트 서랍(넓이·Esc 닫기), 끝까지 넘기면 빈칸 9개가 채워지는지
//         2026-12-12: 사전 준비(#/prep) 단계·체크. 2026-12-11: 이번 화 한 줄, 화 끝 "내 업무라면" → 내 기록, 실습의 내 앱 빈칸 → 복사 문구, 숨은 도전 과제(잠김 → 로고 10번 → 퀴즈 → 2차 관문)
import {launch} from './cdp.mjs';
import {mkdirSync} from 'node:fs';

const base = process.env.SITE_URL || 'file://' + new URL('../site/index.html', import.meta.url).pathname;   // 배포본·배포 주소도 점검: SITE_URL=…
const shots = process.argv.includes('--shots');
const dir = new URL('../site/.check/', import.meta.url).pathname;
if (shots) mkdirSync(dir, {recursive: true});
const EPS = ['1', '2', '3', '4', '5', '6', '7', '8', 'E'];
const BASICS_IDS = ['prep', 'day1', 'day2', 'day3', 'day4', 'day5'];
const routes = ['#/', '#/intro', '#/prep', '#/gallery', ...EPS.map(e => `#/ep/${e}`), ...EPS.map(e => `#/animation/${e}`), '#/labs', ...'123456789'.split('').map(i => `#/lab/${i}`), '#/flow/2', '#/basics', ...BASICS_IDS.map(i => `#/basics/${i}`), '#/badges', '#/record', ...EPS.map(e => `#/note/${e}`)];
const problems = [];
let checked = 0;

for (const [w, h] of [[1280, 860], [390, 844]]) {
  const {page, close} = await launch({width: w, height: h, blockNetwork: !/^https?:/.test(base), allowHosts: ['video.studydev.com']});
  try {
    await page.send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});   // 넘김 애니메이션 없이 빠르게
    await page.goto(base, 1500);
    { const e = page.logs.filter(l => /exception|console\.error/.test(l)); if (e.length) problems.push(`${w}px 처음 열 때 오류: ${e[0].slice(0, 200)}`); }
    await page.eval(`(() => { try { localStorage.clear(); } catch {} })()`);
    for (const r of routes) {
      page.logs.length = 0;
      await page.eval(`location.hash = ${JSON.stringify(r)}`);
      await page.sleep(r.startsWith('#/ep') ? 700 : 350);
      const res = await page.eval(`(async () => {
        for (const i of document.images) i.loading = 'eager';
        await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
        const broken = [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
        const over = document.documentElement.scrollWidth - innerWidth;
        const stage = document.getElementById('bk-stage');
        let book = null;
        if (stage) {
          const ep = location.hash.split('/')[2];
          stage.classList.add('measuring');
          const cuts = [...stage.querySelectorAll('.bk-page.cut[data-ep="' + ep + '"]')];
          let bubbles = 0; const outside = [];
          for (const pg of cuts) { const p = pg.querySelector('.panel'), pr = p.getBoundingClientRect();
            for (const b of p.querySelectorAll('.bub')) { bubbles++; const br = b.getBoundingClientRect(); if (br.left < pr.left - 2 || br.right > pr.right + 2 || br.top < pr.top - 2 || br.bottom > pr.bottom + 2) outside.push(p.dataset.id); } }
          stage.classList.remove('measuring');
          const endOver = [...stage.querySelectorAll('.bk-page.end-l[data-ep="' + ep + '"] .end-in, .bk-page.end-r[data-ep="' + ep + '"] .end-in')].filter(x => x.scrollHeight > x.clientHeight + 2).map(x => x.parentElement.className.match(/end-[lr]/)[0] + ' ' + (x.scrollHeight - x.clientHeight) + 'px');
          book = {ep, cuts: cuts.length, bubbles, outside: [...new Set(outside)], endOver, focus: document.getElementById('bk-focus')?.textContent || '', open: stage.querySelectorAll('.bk-page:not([hidden])').length,
            first: stage.querySelector('.bk-page:not([hidden])')?.dataset.ep, sw: Math.round(stage.getBoundingClientRect().width)};
        }
        return {intro: (() => { const f = document.getElementById('intro-deck'); try { return f ? f.contentDocument.querySelectorAll('.slide').length : -1; } catch { return -2; } })(), broken, over, book, checks: document.querySelectorAll('#view .cr-check > li').length, hero: !!document.querySelector('#view .cr-hero'), flow: document.querySelectorAll('#view #fl-chat .lab-hero').length + document.querySelectorAll('#view #fl-status .place').length / 3 - 1, labs: document.querySelectorAll('#view .labs-page .lab-tile').length, notes: document.querySelectorAll('#view .note').length, gallery: !!document.querySelector('#view .gallery a[href$="template=showcase.yml"]') && !document.querySelector('#view .gallery')?.innerText.includes('불러오는 중')};
      })()`);
      const tag = `${w}px ${r}`;
      const errs = page.logs.filter(l => /exception|console\.error|log\.error/.test(l) && !/cdn\.jsdelivr\.net/.test(l));   // 소개 슬라이드의 글꼴 CDN 은 로컬 점검에서 막힌다
      if (errs.length) problems.push(`${tag}: 오류 ${errs.join(' | ').slice(0, 200)}`);
      if (res.broken.length) problems.push(`${tag}: 깨진 그림 ${res.broken.slice(0, 3).join(', ')}`);
      if (res.over > 1) problems.push(`${tag}: 가로 넘침 ${res.over}px`);
      if (r.startsWith('#/ep/')) {
        const ep = r.slice(5), b = res.book;
        const want = await page.eval(`SHOTS.filter(s => s.id.split('-')[0] === ${JSON.stringify(ep)}).length`);
        const wantB = await page.eval(`SHOTS.filter(s => s.id.split('-')[0] === ${JSON.stringify(ep)}).reduce((a, s) => a + (LINES[s.id] || []).length, 0)`);
        if (!b) problems.push(`${tag}: 책장이 없음`);
        else {
          if (b.cuts !== want) problems.push(`${tag}: 컷 ${b.cuts} ≠ 컷 목록 ${want}`);
          if (b.bubbles !== wantB) problems.push(`${tag}: 말풍선 ${b.bubbles} ≠ 글 ${wantB}`);
          if (b.outside.length) problems.push(`${tag}: 말풍선이 컷 밖으로 — ${b.outside.join(', ')}`);
          if (b.endOver.length) problems.push(`${tag}: 화 끝 쪽 글이 넘침 — ${b.endOver.join(', ')}`);
          if (!/개념.*할 일.*보이는 결과/.test(b.focus)) problems.push(`${tag}: 이번 화 한 줄(개념·할 일·결과)이 없음`);
          if (b.open !== (w >= 900 ? 2 : 1)) problems.push(`${tag}: 펼쳐진 쪽 ${b.open}`);
          if (b.first !== ep) problems.push(`${tag}: 펼쳐진 쪽이 ${b.first}화`);
        }
      }
      if (r.startsWith('#/animation/')) {
        const id = r.split('/').pop();
        const ok = await page.eval(`document.querySelector('#nav-animation[aria-current="true"]') &&
          document.querySelector('.mc video')?.getAttribute('src') === 'https://video.studydev.com/vibe-blanks/ep${id}.mp4' &&
          document.querySelector('.mc-switch')?.hash === '#/ep/${id}' &&
          document.querySelectorAll('[data-film]').length === ${EPS.length}`);
        if (!ok) problems.push(`${tag}: 애니메이션 회차·탭·웹툰 전환 확인`);
      }
      if (r.startsWith('#/lab/') && res.flow !== 1) problems.push(`${tag}: 실습 화면(대화로 따라 하기)이 그려지지 않음`);
      if (r === '#/labs' && res.labs !== 10) problems.push(`${tag}: 실습 목록 ${res.labs} ≠ 10`);
      if (r.startsWith('#/basics/')) { const want = await page.eval(`BASICS.LESSONS.find(l => l.id === ${JSON.stringify(r.slice(9))}).parts.reduce((a, p) => a + p.steps.length, 0)`); if (!res.hero || res.checks !== want) problems.push(`${tag}: 확장판 레슨 — 체크 ${res.checks} ≠ 단계 ${want}`); }
      if (['#/basics', '#/badges', '#/record'].includes(r) && !res.hero) problems.push(`${tag}: 코스 화면이 그려지지 않음`);
      if (r.startsWith('#/flow/') && res.flow !== 1) problems.push(`${tag}: 대화로 따라 하기 화면이 그려지지 않음`);
      if (r === '#/intro' && (res.intro === -1 || (res.intro >= 0 && res.intro < 10))) problems.push(`${tag}: 소개 슬라이드가 열리지 않음 (${res.intro})`);
      if (r === '#/gallery' && !res.gallery) problems.push(`${tag}: 갤러리(올리기 단추·목록)가 그려지지 않음`);
      if (r.startsWith('#/note/') && res.notes !== 1) problems.push(`${tag}: 노트가 그려지지 않음`);
      if (shots) await page.shot(`${dir}${w}-${r.replace(/[#/]+/g, '-').replace(/^-|-$/g, '') || 'home'}.png`);
      checked++;
    }
    // 대사 듣기: 1화에서 듣기 → 말풍선이 밝아지고, 펼친 쪽의 대사가 끝나면 저절로 다음 장으로(소리를 못 내는 브라우저에서도 순서는 같다)
    await page.eval(`location.hash = '#/ep/1'`); await page.sleep(500);
    const pos = await page.eval(`(() => { const b = document.getElementById('bk-play'); b.scrollIntoView({block: 'center'}); const r = b.getBoundingClientRect(); window.__before = document.getElementById('bk-count').textContent; return {x: r.x + r.width / 2, y: r.y + r.height / 2}; })()`);
    await page.click(pos.x, pos.y);   // 사람의 누르기(자동 재생 허용 조건)
    const voice = await page.eval(`(async () => {
      const count = () => document.getElementById('bk-count').textContent, before = window.__before;
      await new Promise(r => setTimeout(r, 60));
      const lit = !!document.querySelector('.bub.speaking'), pressed = document.getElementById('bk-play').getAttribute('aria-pressed');
      let turned = false; for (let k = 0; k < 120 && !turned; k++) { await new Promise(r => setTimeout(r, 250)); turned = count() !== before; }
      document.getElementById('bk-play').click();
      return {lit, pressed, turned, after: count(), rate: document.getElementById('bk-rate-v').textContent};
    })()`);
    if (!voice.lit || voice.pressed !== 'true' || !voice.turned) problems.push(`${w}px 대사 듣기: ${JSON.stringify(voice)}`);
    // 화 끝에서 멈춤: 1화 마지막 컷에서 듣기 → 화 끝 오른쪽 쪽(실습 안내)에 닿으면 저절로 멈추고 2화로 넘어가지 않는다(2026-12-12)
    await page.eval(`(async () => { location.hash = '#/ep/1'; await new Promise(r => setTimeout(r, 400));
      const open = () => [...document.querySelectorAll('#bk-stage .bk-page:not([hidden])')];
      for (let k = 0; k < 20 && !open().some(pg => pg.querySelector('.panel[data-id="1-8"]')); k++) { document.querySelector('.bk-nav[data-turn="1"]').click(); await new Promise(r => setTimeout(r, 900)); } })()`);
    await page.sleep(400);
    const pos2 = await page.eval(`(() => { const b = document.getElementById('bk-play'); b.scrollIntoView({block: 'center'}); const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; })()`);
    await page.click(pos2.x, pos2.y);
    const endStop = await page.eval(`(async () => {
      const started = Player.playing();
      for (let k = 0; k < 160 && Player.playing(); k++) await new Promise(r => setTimeout(r, 250));
      await new Promise(r => setTimeout(r, 1500));
      const open = [...document.querySelectorAll('#bk-stage .bk-page:not([hidden])')];
      return {started, playing: Player.playing(), lab: open.some(pg => pg.classList.contains('end-r')), ep: open.map(pg => pg.dataset.ep).join(','), count: document.getElementById('bk-count').textContent};
    })()`);
    if (!endStop.started || endStop.playing || !endStop.lab || endStop.ep.includes('2')) problems.push(`${w}px 화 끝에서 듣기 멈춤: ${JSON.stringify(endStop)}`);
    // 실습하고 돌아와 실습 쪽에서 다시 듣기 → 2화로 이어 간다
    const pos3 = await page.eval(`(() => { const b = document.getElementById('bk-play'); const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; })()`);
    await page.click(pos3.x, pos3.y);
    const resume = await page.eval(`(async () => {
      const ep = () => [...document.querySelectorAll('#bk-stage .bk-page:not([hidden])')].map(pg => pg.dataset.ep).join(',');
      for (let k = 0; k < 60 && !ep().includes('2'); k++) await new Promise(r => setTimeout(r, 250));
      const r = {ep: ep(), playing: Player.playing()}; if (Player.playing()) document.getElementById('bk-play').click(); return r;
    })()`);
    if (!resume.ep.includes('2')) problems.push(`${w}px 실습 쪽에서 다시 듣기 → 2화: ${JSON.stringify(resume)}`);
    // 실습 마침: 실습 1 을 '끝까지 펼치기' → 마친 실습·진행률·뱃지가 켜진다(체크리스트 없음, 2026-12-02)
    await page.eval(`location.hash = '#/lab/1'`); await page.sleep(400);
    const badge = await page.eval(`(async () => {
      document.querySelector('[data-fl="all"]').click(); await new Promise(r => setTimeout(r, 100));
      const pct = document.getElementById('prog-pct').textContent, side = !!document.querySelector('#fl-nav .lab-link.on.done');
      location.hash = '#/badges'; await new Promise(r => setTimeout(r, 300));
      return {on: !!document.querySelector('#view .cr-badges .on'), pct, side};
    })()`);
    if (!badge.on || badge.pct === '0%' || !badge.side) problems.push(`${w}px 실습 마침: ${JSON.stringify(badge)}`);
    // 사전 준비: 두 파트(GitHub 준비 · 내 노트북 PC) 단계 8개(왜? · 직접/AI · 완료 체크), 도구별 프로젝트 만들기 3칸·화면 그림, 체크하면 진행이 늘고 지도 칸이 켜진다. 예전 #/lab/0 은 사전 준비로 간다
    await page.eval(`location.hash = '#/lab/0'`); await page.sleep(400);
    const lab0 = await page.eval(`location.hash`);
    if (lab0 !== '#/prep') problems.push(`${w}px 예전 실습 0 주소가 사전 준비로 안 감: ${lab0}`);
    await page.eval(`location.hash = '#/prep'`); await page.sleep(300);
    const prep = await page.eval(`(async () => {
      const steps = document.querySelectorAll('#view .ps:not(.stuck)').length, whys = document.querySelectorAll('#view .ps-why').length, asks = document.querySelectorAll('#view .ps [data-copy]').length;
      const c = document.querySelector('[data-prep="account"]'); c.click(); await new Promise(r => setTimeout(r, 100));
      const prog = document.querySelector('.prep-prog b').textContent, on = document.querySelectorAll('.prep-map .pm.on').length;
      document.querySelector('[data-prep="account"]').click(); await new Promise(r => setTimeout(r, 100));
      const parts = document.querySelectorAll('#view .prep-part').length, mparts = document.querySelectorAll('#view .pmap-part').length, tools = document.querySelectorAll('#view .ps-tools .pt').length, shots = [...document.querySelectorAll('#view .pt-shot img')].filter(i => i.complete && i.naturalWidth > 0).length;
      return {parts, mparts, tools, shots, steps, whys, asks, prog, on, after: document.querySelector('.prep-prog b').textContent, nav: document.getElementById('nav-prep').getAttribute('aria-current')};
    })()`);
    if (prep.parts !== 2 || prep.mparts !== 2 || prep.tools !== 3 || prep.shots !== 3 || prep.steps !== 8 || prep.whys !== 8 || prep.asks < 4 || prep.prog !== '1 / 8' || prep.on !== 1 || prep.after !== '0 / 8' || prep.nav !== 'true') problems.push(`${w}px 사전 준비: ${JSON.stringify(prep)}`);
    // 내 앱 빈칸: 실습 1 에서 앱 제목을 바꾸면 요청 문구·복사할 글에 들어간다(실습 1 은 위에서 끝까지 펼쳤다)
    await page.eval(`location.hash = '#/lab/1'`); await page.sleep(400);
    const mine = await page.eval(`(async () => {
      const box = document.querySelector('.mine-box'); if (!box) return {box: false};
      const inp = box.querySelector('[data-mine="title"]'); inp.value = '점검용 앱'; inp.dispatchEvent(new Event('input', {bubbles: true}));
      await new Promise(r => setTimeout(r, 50));
      const b = [...document.querySelectorAll('#fl-chat [data-ask-copy]')].find(x => x.dataset.askCopy.includes('[앱 제목]'));
      const shown = [...document.querySelectorAll('#fl-chat mark.ph.fill')].some(m => m.textContent === '점검용 앱');
      const stage2 = document.querySelectorAll('.stages li.on').length, endMine = !!document.querySelector('#fl-chat .mine-end [data-copy]');
      const copy = !!b && b.dataset.copy.includes('점검용 앱') && !b.dataset.copy.includes('[');
      inp.value = ''; inp.dispatchEvent(new Event('input', {bubbles: true}));
      return {box: true, copy, shown, stage2, endMine, after: !!b && b.dataset.copy.includes('주말 어디갈까')};
    })()`);
    if (!mine.box || !mine.copy || !mine.shown || mine.stage2 < 2 || !mine.endMine || !mine.after) problems.push(`${w}px 내 앱 빈칸: ${JSON.stringify(mine)}`);
    // 화 끝 "내 업무라면" 한 줄 → 내 기록에 모인다
    await page.eval(`location.hash = '#/ep/2'`); await page.sleep(500);
    const work = await page.eval(`(async () => {
      const inp = document.querySelector('.bk-page.end-l[data-ep="2"] [data-work="2"]'); if (!inp) return {inp: false};
      inp.value = '점검: 보고서 초안을 저장소에'; inp.dispatchEvent(new Event('input', {bubbles: true}));
      location.hash = '#/record'; await new Promise(r => setTimeout(r, 300));
      const rec = document.querySelector('#view').innerText.includes('점검: 보고서 초안을 저장소에');
      location.hash = '#/note/2'; await new Promise(r => setTimeout(r, 300));
      const tip = (document.querySelector('#view .work-box')?.innerText || '').includes('점검: 보고서 초안을 저장소에');
      return {inp: true, rec, tip};
    })()`);
    if (!work.inp || !work.rec || !work.tip) problems.push(`${w}px 내 업무라면: ${JSON.stringify(work)}`);
    // 숨은 도전 과제: 처음엔 주소로도 못 들어간다 → 로고 3초 안에 10번 → 퀴즈 6쌍 → 2차 관문·제출 링크
    await page.eval(`location.hash = '#/quest'`); await page.sleep(300);
    const locked = await page.eval(`location.hash === '#/' && !document.querySelector('#view .quest')`);
    if (!locked) problems.push(`${w}px 도전 과제가 잠겨 있지 않음`);
    await page.eval(`window.scrollTo(0, 0)`);
    const lp = await page.eval(`(() => { const r = document.getElementById('logo').getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; })()`);
    for (let k = 0; k < 10; k++) await page.click(lp.x, lp.y);
    await page.sleep(400);
    const quest = await page.eval(`(async () => {
      const at = location.hash, pairs = document.querySelectorAll('#view .qz-n').length;
      let wrong = false;
      const n0 = document.querySelector('.qz-n'), bad = [...document.querySelectorAll('.qz-d')].find(d => d.dataset.qd !== n0.dataset.qn);
      n0.click(); bad.click(); wrong = bad.classList.contains('bad') && !bad.classList.contains('ok');
      for (const n of [...document.querySelectorAll('.qz-n')]) { n.click(); document.querySelector('.qz-d[data-qd="' + CSS.escape(n.dataset.qn) + '"]').click(); }
      await new Promise(r => setTimeout(r, 900));
      const g2 = document.getElementById('gate2');
      return {at, pairs, wrong, gate2: !!g2, submit: g2?.querySelector('a.btn.primary')?.href || '', copy: !!g2?.querySelector('[data-copy]'), over: document.documentElement.scrollWidth - innerWidth};
    })()`);
    if (quest.at !== '#/quest' || quest.pairs !== 6 || !quest.wrong || !quest.gate2 || !/template=quest\.yml$/.test(quest.submit) || !quest.copy || quest.over > 1) problems.push(`${w}px 숨은 도전 과제: ${JSON.stringify(quest)}`);
    if (shots) await page.shot(`${dir}${w}-quest.png`);
    // 노트 서랍: 3화 끝 펼침면의 단추로 열고 Esc 로 닫기
    await page.eval(`location.hash = '#/ep/3'`); await page.sleep(500);
    const drawer = await page.eval(`(async () => {
      document.querySelector('.bk-page.end-l[data-ep="3"] [data-open-note]').click(); await new Promise(r => setTimeout(r, 200));
      const open = !document.getElementById('drawer').hidden && !!document.querySelector('#drawer .note');
      const dw = Math.round(document.getElementById('drawer').getBoundingClientRect().width);
      document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); await new Promise(r => setTimeout(r, 100));
      return {open, closed: document.getElementById('drawer').hidden, dw};
    })()`);
    if (!drawer.open || !drawer.closed) problems.push(`${w}px 노트 서랍: 열림 ${drawer.open}, 닫힘 ${drawer.closed}`);
    if (w >= 1280 && drawer.dw < 900) problems.push(`${w}px 노트 서랍이 좁음 ${drawer.dw}px`);
    // 실습 체험: 실습 5 를 '다음'으로 끝까지 → 끝 상자, 상태의 바뀐 줄, 마친 실습 기록
    await page.eval(`location.hash = '#/lab/5'`); await page.sleep(500);
    const flow = await page.eval(`(async () => {
      let n = 0; const nx = () => document.querySelector('[data-fl="next"]');
      const lines = () => document.querySelectorAll('#fl-chat .line').length; const before = lines(); nx().click(); const one = lines() - before;
      if (one !== 1) return {one};
      while (!nx().disabled && n < 60) { nx().click(); n++; await new Promise(r => setTimeout(r, 10)); }
      const st = JSON.parse(localStorage.getItem('vibe-blanks:v1') || '{}');
      return {n, lesson: !!document.querySelector('#fl-chat .lesson'), changed: document.querySelectorAll('#fl-status li.changed').length,
        me: document.querySelectorAll('#fl-chat .msg.me').length, calls: document.querySelectorAll('#fl-chat .call').length, done: (st.labs || []).includes('5'),
        site: document.querySelector('#fl-status .place.site')?.innerText.replace(/\s+/g, ' ')};
    })()`);
    if (!flow.lesson || !flow.done || !flow.changed || !flow.me || !flow.calls) problems.push(`${w}px 실습 체험: ${JSON.stringify(flow)}`);
    // 1화 첫 장부터 끝 장까지 넘기기 → 화마다 끝 펼침면을 지나면 위쪽 빈칸이 채워져야 한다
    await page.eval(`location.hash = '#/ep/1'`); await page.sleep(500);
    const turns = await page.eval(`(async () => {
      let n = 0; const next = () => document.querySelector('[data-turn="1"]');
      while (!next().disabled && n < 200) { next().click(); n++; await new Promise(r => setTimeout(r, 15)); }
      return {n, last: document.getElementById('bk-count').textContent};
    })()`);
    const filled = await page.eval(`document.querySelectorAll('#dots .dot.on').length`);
    if (filled !== 9) problems.push(`${w}px 끝까지 넘겼는데 채워진 빈칸 ${filled} / 9`);
    console.log(`${w}px: 내 앱 빈칸 → 복사 문구 ${mine.copy ? '반영' : '안 됨'}, 내 업무라면 → 내 기록 ${work.rec ? '모임' : '안 모임'}, 도전 과제 잠김 ${locked ? '확인' : '안 됨'} → 로고 10번 ${quest.at} → 퀴즈 ${quest.pairs}쌍 → 2차 관문 ${quest.gate2 ? '열림' : '안 열림'}`);
    console.log(`${w}px: 화면 ${routes.length}개, 듣기 → 말풍선 강조 ${voice.lit ? '됨' : '안 됨'}·저절로 넘김 ${voice.turned ? voice.after : '안 됨'}(속도 ${voice.rate})·화 끝 실습 쪽에서 멈춤 ${endStop.lab && !endStop.playing ? endStop.count : '안 됨'} → 다시 듣기 ${resume.ep.includes('2') ? '2화로' : '안 넘어감'}, 실습 1 끝까지 → 뱃지 ${badge.on ? '켜짐' : '안 켜짐'}·진행률 ${badge.pct}, 대화 화면 실습 5 를 ${flow.n}번 '다음'으로 끝까지(내 말 ${flow.me}·한 일 ${flow.calls}·바뀐 줄 ${flow.changed}), 노트 서랍 폭 ${drawer.dw}px, 끝까지 ${turns.n}번 넘김(${turns.last}), 채운 빈칸 ${filled}/9`);
  } finally { await close(); }
}

if (problems.length) { console.error(`✕ 사이트 점검 — 문제 ${problems.length}개\n- ` + problems.join('\n- ')); process.exit(1); }
console.log(`✓ 사이트 점검 통과 — ${checked}개 화면(두 폭), 오류·깨진 그림·가로 넘침·말풍선 이탈 없음, 화마다 컷·말풍선 수 일치, 책장 넘김·노트 서랍·진행 저장 동작`);
