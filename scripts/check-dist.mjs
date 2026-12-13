// 배포본(또는 원본) 점검 — 브라우저 없이 빠르게: 페이지가 읽는 파일, 스크립트 문법, 대사 음성·웹툰 그림, 이슈 양식.
//   node scripts/check-dist.mjs     (PR 점검 workflow 가 check-site.mjs 앞에 돌린다)
import {readFileSync, existsSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const site = join(root, 'site');
const problems = [];
let files = 0;

// 1) site/index.html 이 부르는 파일(css·js)이 모두 있는가
const html = readFileSync(join(site, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('//'));
for (const r of refs) { files++; if (!existsSync(join(site, r))) problems.push(`index.html 이 부르는 파일 없음: ${r}`); }

// 2) 스크립트 문법 (브라우저용 스크립트를 실행하지 않고 해석만)
const scripts = refs.filter(r => r.endsWith('.js'));
for (const r of scripts) {
  const p = join(site, r); if (!existsSync(p)) continue;
  try { new vm.Script(readFileSync(p, 'utf8'), {filename: r}); } catch (e) { problems.push(`문법 오류 ${r}: ${e.message}`); }
}

// 3) 데이터가 가리키는 그림·음성 (웹툰 컷, 대사 음성)
const g = {};
const ctx = vm.createContext({window: g});
for (const r of ['../art/shots.data.js', '../art/voice.data.js', '../practice/labs.data.js', '../notes/notes.data.js']) vm.runInContext(readFileSync(join(site, r), 'utf8'), ctx);
const webp = p => join(site, 'img', p.replace(/^\.\.\/art\//, '').replace(/\.png$/, '.webp'));
for (const c of Object.values(g.VOICE.clips).flat()) if (c) { files++; if (!existsSync(join(site, 'audio', c.f))) problems.push(`음성 없음: ${c.f}`); }
for (const L of g.LABS) for (const s of L.steps) if (s.scene?.img) { files++; if (!existsSync(webp(s.scene.img))) problems.push(`실습 ${L.id} 장면 그림 없음: ${s.scene.img}`); }
for (const n of g.NOTES) if (n.scene?.img) { files++; if (!existsSync(webp(n.scene.img))) problems.push(`노트 ${n.ep} 그림 없음: ${n.scene.img}`); }
const cuts = readdirSync(join(site, 'img', 'cut')).filter(f => f.endsWith('.webp'));
for (const s of g.SHOTS) {   // 화면 컷은 기기 틀 그림이 없으면 ui/shots/<화면>.webp 로 대신한다(art/comic.js)
  if (s.kind === 'diagram') continue;   // 도식은 HTML 로 그린다
  const id = s.id.split('-'), base = `ep${id[0]}-${id[1].padStart(2, '0')}`; files++;
  if (!cuts.some(f => f.startsWith(base)) && !(s.kind === 'screen' && existsSync(join(site, 'img', 'ui', 'shots', `${s.screen}.webp`)))) problems.push(`웹툰 컷 그림 없음: ${base}`);
}

// 애니메이션 목록과 영상·표지가 모두 배포되었는지 확인한다.
vm.runInContext(readFileSync(join(site, 'animation/library.js'), 'utf8'), ctx);
if (existsSync(join(site, 'motion'))) problems.push('이전 영상 폴더가 남아 있음');
const episodes = [...new Set(g.SHOTS.map(s => s.id.split('-')[0]))];
for (const id of episodes) {
  const book = g.AnimationBooks?.[id];
  if (book?.id !== id || !book.title || !(book.seconds > 0)) problems.push('애니메이션 목록 확인: ' + id);
  for (const name of [`ep${id}.mp4`, `poster${id}.jpg`]) {
    const path = join(site, 'animation', name);
    files++;
    if (!existsSync(path) || statSync(path).size < 1024) problems.push('애니메이션 파일 확인: ' + name);
  }
}

// 4) 빈 파일·시작 키트
for (const r of [...refs, 'weekend-places-kit.zip']) { const p = join(site, r); if (existsSync(p) && statSync(p).size === 0) problems.push(`빈 파일: ${r}`); }
if (!existsSync(join(site, 'weekend-places-kit.zip'))) problems.push('시작 키트 zip 없음');
if (!existsSync(join(site, 'gallery.js'))) problems.push('갤러리 site/gallery.js 없음');
if (existsSync(join(root, '.github')) && !existsSync(join(root, '.github', 'ISSUE_TEMPLATE', 'showcase.yml'))) problems.push('결과물 이슈 양식(showcase.yml) 없음');

// 5) 도전 과제 제출 이슈 양식 (배포본에만 있다)
const form = join(root, '.github', 'ISSUE_TEMPLATE', 'quest.yml');
if (existsSync(join(root, '.github'))) {
  if (!existsSync(form)) problems.push('도전 과제 이슈 양식(.github/ISSUE_TEMPLATE/quest.yml) 없음');
  else if (!/^name: /m.test(readFileSync(form, 'utf8'))) problems.push('도전 과제 이슈 양식 형식');
}
const submit = readFileSync(join(site, 'work.js'), 'utf8').match(/submit: '([^']+)'/)?.[1] || '';
if (!/template=quest\.yml$/.test(submit)) problems.push(`도전 과제 제출 주소가 이슈 양식을 가리키지 않음: ${submit}`);

if (problems.length) { console.error(`✕ 배포본 점검 — 문제 ${problems.length}개\n- ` + problems.slice(0, 40).join('\n- ')); process.exit(1); }
console.log(`✓ 배포본 점검 통과 — 파일 ${files}개, 스크립트 ${scripts.length}개 문법, 애니메이션 ${episodes.length}편, 컷 ${g.SHOTS.length}·음성·장면 그림 있음, 이슈 양식 ${existsSync(form) ? '있음' : '(원본 — 배포본에서 확인)'}`);

