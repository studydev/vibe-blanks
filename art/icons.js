// 화마다 다루는 기능의 아이콘(웹툰 머리줄 · 화 끝 펼침면 · 실습 화면 · 첫 화면 · 도현의 GitHub Tips 에서 같은 자리·같은 모양으로 쓴다).
// 1화 commit 은 GitHub 이 아니라 Git 의 기능이라 'Git' 으로 적는다(사용자, 2026-12-02). 선은 currentColor.
(function () {
const P = {
  '1': '<circle cx="12" cy="12" r="4"/><path d="M2 12h6M16 12h6"/>',
  '2': '<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 1h12v-3"/><path d="M9 3v7l2-1.6L13 10V3"/>',
  '3': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="12" cy="14.5" r="3"/><path d="M9 14.5h6"/>',
  '4': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  '5': '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10M18 17V9a3 3 0 0 0-3-3h-4"/><path d="M13 3.5 10.5 6 13 8.5"/>',
  '6': '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M5 7v10M19 7v10M7 5h10"/><path d="M9 12h6"/>',
  '7': '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
  '8': '<path d="M7 19h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 10 4.5 4.5 0 0 0 7 19z"/><path d="M10.5 12.5 9 14l1.5 1.5M13.5 12.5 15 14l-1.5 1.5"/>',
  'E': '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
};
const icon = ep => `<svg class="feat-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[ep] || P['1']}</svg>`;
// 기능 표시: 아이콘 + "Git · commit" (노트의 prod·feat 를 쓴다)
const label = ep => { const n = (window.NOTES || []).find(x => x.ep === ep); return n ? `${n.prod} · ${n.feat}` : ''; };
const pill = ep => `<span class="feat-pill">${icon(ep)}<span>${label(ep)}</span></span>`;
window.Feat = {icon, label, pill};
})();
