// 갤러리 모으기 — 이 저장소의 열린 이슈 중 이슈 양식으로 낸 것([결과물] · [도전 과제])을 읽어 site/gallery.js 로 쓴다.
//   GITHUB_TOKEN=… GITHUB_REPOSITORY=studydev/vibe-blanks node scripts/build-gallery.mjs <출력 파일>
// Pages 배포 Actions 가 이슈가 열리거나 고쳐지거나 닫힐 때마다 돌린다. 닫힌 이슈는 싣지 않는다(내리기 = 이슈 닫기).
// 공개 주소는 https://<아이디>.github.io/… 만, 저장소는 https://github.com/<아이디>/<이름> 만 싣는다. 글은 길이만 자르고, 화면에서 이스케이프한다.
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const out = process.argv[2] || 'site/gallery.js';
const repo = process.env.GITHUB_REPOSITORY || 'studydev/vibe-blanks';
const headers = {Accept: 'application/vnd.github+json', 'User-Agent': 'vibe-blanks-gallery', ...(process.env.GITHUB_TOKEN ? {Authorization: `Bearer ${process.env.GITHUB_TOKEN}`} : {})};
const URL_RE = /^https:\/\/[A-Za-z0-9-]{1,39}\.github\.io(\/[^\s<>"'`]*)?$/;
const REPO_RE = /^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}\/?$/;
const KIND = [['[결과물]', 'app'], ['[도전 과제]', 'quest']];

// 이슈 양식의 본문: "### 질문\n\n답\n\n### …" (빈 답은 "_No response_")
function fields(body = '') {
  const f = {};
  for (const part of body.split(/^### /m).slice(1)) {
    const [head, ...rest] = part.split('\n');
    const v = rest.join('\n').trim();
    f[head.trim()] = v === '_No response_' ? '' : v;
  }
  return f;
}
const pick = (f, prefix) => { const k = Object.keys(f).find(x => x.startsWith(prefix)); return k ? f[k] : ''; };
const has = (f, prefix) => Object.keys(f).some(x => x.startsWith(prefix));
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
// 제출 칸에 말이나 꺾쇠가 섞여도, https:// 가 빠져도 첫 주소만 꺼낸다
const findUrl = (s, host) => {
  const m = String(s || '').match(new RegExp(`(?:https?://)?${host}[^\\s<>"'\`()\\[\\]]*`, 'i'));
  return m ? 'https://' + m[0].replace(/^https?:\/\//i, '').replace(/[.,;:!?]+$/, '') : '';
};

const issues = [];
for (let page = 1; page <= 5; page++) {
  const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=open&per_page=100&page=${page}`, {headers});
  if (!r.ok) throw new Error(`이슈 목록 ${r.status} ${await r.text()}`);
  const list = await r.json();
  issues.push(...list.filter(i => !i.pull_request));
  if (list.length < 100) break;
}

const items = [];
for (const i of issues) {
  const f = fields(i.body);
  const kind = KIND.find(([p]) => i.title.startsWith(p))?.[1] || (has(f, '게임 이름') ? 'quest' : has(f, '앱 이름') ? 'app' : '');   // 제목 머리를 지워도 양식 본문으로 알아본다
  if (!kind || !has(f, '공개 주소')) continue;
  const url = findUrl(pick(f, '공개 주소'), '[A-Za-z0-9-]{1,39}\\.github\\.io');
  const repoUrl = (findUrl(pick(f, '저장소 주소'), 'github\\.com/[A-Za-z0-9-]{1,39}/[A-Za-z0-9._-]{1,100}').match(/^https:\/\/github\.com\/[^/]+\/[^/#?]+/) || [''])[0].replace(/\.git$/i, '');
  if (!URL_RE.test(url)) continue;                      // 공개 주소가 github.io 가 아니면 싣지 않는다
  const devices = kind === 'quest' ? [...pick(f, '쓴 휴대폰 장치').matchAll(/- \[[xX]\] ([^\n]+)/g)].map(m => cut(m[1], 30)) : [];
  items.push({kind, n: i.number, user: i.user?.login || '', at: i.created_at,
    name: cut(pick(f, kind === 'quest' ? '게임 이름' : '앱 이름') || i.title.replace(/^\[[^\]]+\]\s*/, ''), 40),
    url, repo: REPO_RE.test(repoUrl) ? repoUrl : '', region: cut(pick(f, '담은 지역'), 60), devices,
    about: cut(pick(f, '한 줄 소개'), 160)});
}
items.sort((a, b) => b.n - a.n);
const seen = new Set();   // 같은 사람이 같은 주소를 여러 번 내면 마지막 것만
const uniq = items.filter(x => { const key = `${x.kind} ${x.user} ${x.url.toLowerCase().replace(/\/+$/, '')}`; if (seen.has(key)) return false; seen.add(key); return true; });
items.length = 0; items.push(...uniq);
mkdirSync(dirname(out), {recursive: true});
writeFileSync(out, `// 자동 생성 — scripts/build-gallery.mjs (배포 때 이슈에서 모음). 직접 고치지 않는다.\nwindow.GALLERY = ${JSON.stringify({updated: new Date().toISOString(), items})};\n`);
console.log(`✓ 갤러리 — 결과물 ${items.filter(x => x.kind === 'app').length} · 도전 과제 ${items.filter(x => x.kind === 'quest').length} (열린 이슈 ${issues.length}개 중) → ${out}`);
