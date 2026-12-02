// 도현의 노트 그리기. notes/notes.html(미리 보기)과 site/(조립)가 함께 쓴다. 모양은 notes/notes.css(.v-note 아래).
// 필요한 전역: NOTES·NOTE_META(notes/notes.data.js).
(function () {
let A = p => p;
let labLink = id => `../practice/cards.html?lab=${id}`;
const {LANES, HANDS} = window.NOTE_META;
const NAME = {seoyun: '서윤', dohyun: '도현', sua: '수아', junho: '준호'};
const NUM = '①②③④⑤⑥⑦⑧⑨⑩';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, ' ');
const cut = id => { const [e, k] = id.split('-'); return `${e === 'E' ? '에필로그' : e + '화'} ${NUM[k - 1]}`; };

// 전문가 관점(2026-12-02 사용자): 실습과 겹치는 "AI 에게·손·조심"은 빼고, 한 줄 정리 · 정확히는 · 실무 팁 · 명령어와 문서만.
function note(n) {
  const feat = window.Feat ? Feat.pill(n.ep) : `<span>${esc(n.prod)} · ${esc(n.feat)}</span>`;
  return `<article class="note pro" id="note-${n.ep}">
    <header><p class="kicker">${feat}<span class="lab">실습 ${esc(n.lab)} · ${esc(n.title)}</span></p><h2>${esc(n.learned)}</h2></header>
    <div class="grid">
      <figure class="webtoon"><img src="${A(n.scene.img)}" alt="" loading="lazy"><figcaption><span class="cap">웹툰에서는</span>${n.lines.map(b => `<p class="${b.k === 'nar' ? 'nar' : ''}">${b.who ? `<b>${NAME[b.who]}</b> ` : ''}${fmt(b.t)} <span class="cap">${cut(b.id)}</span></p>`).join('')}</figcaption></figure>
      <div>
        <h3>정확히는</h3><p class="what">${esc(n.what)}</p>
        <h3>실무 팁</h3><ul class="pro-tips">${n.pro.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <h3>명령어 · 문서</h3><p class="links">${[...n.cmds.map(c => `<code>${esc(c)}</code>`), ...n.links.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`)].join(' · ')}</p>
        <a class="go" href="${labLink(n.lab)}">실습 ${n.lab} 하러 가기 →</a>
      </div>
    </div>
  </article>`;
}
window.Notes = {note, setAsset: fn => { A = fn; }, setLabLink: fn => { labLink = fn; }};
})();
