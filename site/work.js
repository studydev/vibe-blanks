// 업무 연결 · 화별 한 줄 · 빈칸 3단계 · 숨은 도전 과제에 쓰는 글 (개선 계획 docs/11-improvement-plan-2026-12-11.md).
// 그리는 코드는 site.js(첫 화면·책장·Tips·도전 과제)와 practice/flow.js(실습 빈칸)에 있고, 이 파일은 글과 작은 도우미만 둔다.
(function () {
// 1. 업무 번역 사전 — [GitHub 말, 원어, 회사 말, 한 줄 풀이]
const DICT = [
  ['저장소', 'repository', '공유 폴더', '파일과 고친 기록이 함께 들어 있는 팀 폴더'],
  ['커밋', 'commit', '저장 + 메모', '"여기까지 했음"을 한 줄 메모와 함께 남기는 저장'],
  ['브랜치', 'branch', '초안 복사본', '원본은 그대로 두고 복사본에서 고치기'],
  ['PR', 'pull request', '검토 요청', '"이렇게 바꿔도 될까요?" 하고 바뀐 곳을 보여 주며 올리는 결재'],
  ['병합', 'merge', '최종 반영', '검토가 끝난 초안을 원본에 합치기'],
  ['이슈', 'issue', '업무 요청서', '할 일 한 건을 번호를 붙여 적어 두기'],
  ['Pages', 'GitHub Pages', '공유 링크', '누구나 열 수 있는 주소로 공개하기'],
  ['리뷰', 'review', '검토 의견', '바뀐 곳에 남기는 의견'],
  ['Actions', 'GitHub Actions', '자동 검수', '올릴 때마다 기계가 먼저 확인하기'],
  ['Codespaces', 'Codespaces', '빌려 쓰는 업무 PC', '브라우저에서 여는 작업용 컴퓨터'],
  ['릴리스', 'release', '이름 붙인 배포판', '"부산판 v1.0" 처럼 버전에 이름 붙이기'],
];
const word = k => DICT.find(d => d[0] === k);

// 2. 화마다 개념 하나 · 할 일 하나 · 보이는 결과 하나 (+ 회사 말, "내 업무라면" 예시, 실습의 핵심 단계)
const FOCUS = {
  1: {concept: '커밋 — 작업 지점', act: '잘 될 때 저장하고, 망가지면 되돌리기(되돌리기는 선택)', result: "저장 기록에 '첫 화면'이 보이면 성공", work: ['커밋'],
    example: '최종_최종_진짜최종.pptx 대신, 고칠 때마다 커밋 메모로 버전 남기기'},
  2: {concept: '저장소 — 컴퓨터 밖의 집', act: 'CLI(gh)로 연결된 AI 에게 저장소를 만들어 올리게 하기', result: 'github.com 의 내 저장소에 커밋이 보이면 성공', work: ['저장소'], core: 0,
    example: '회사 PC 와 집 노트북을 오갈 때 USB·메일 대신 저장소에서 이어 하기'},
  3: {concept: 'Pages — 공개 주소', act: '저장소를 공개 주소로 게시하기', result: '휴대폰에서 내 앱이 열리면 성공', work: ['Pages'],
    example: '회의 자료를 메일 첨부 대신 링크 하나로 공유하기'},
  4: {concept: '이슈 — 할 일 한 건', act: '흩어진 의견을 이슈로 나눠 적기', result: 'Issues 탭에 #1~#3 이 보이면 성공', work: ['이슈'],
    example: '메신저에 흩어진 수정 요청을 번호 붙은 요청서로 모으기'},
  5: {concept: '브랜치와 PR — 초안에서 고치기', act: '브랜치에서 고치고 PR 로 합치기', result: '합친 뒤 공개 앱에 제주 카드가 보이면 성공', work: ['브랜치', 'PR', '병합'], core: 0,
    example: '원본 보고서는 두고 초안에서 고친 뒤, 팀장님께 검토 요청 올리기'},
  6: {concept: '일 나누기 — 따로 작업하고 서로 검토', act: '대화창 둘에 이슈를 하나씩 맡기기', result: 'PR 두 개가 따로 열리면 성공', work: ['리뷰'], core: 0,
    example: '장표를 두 사람이 나눠 만들고 서로 검토 의견 남기기'},
  7: {concept: 'Actions — 자동 검사', act: 'PR 마다 검사가 돌게 하기', result: 'PR 화면에 검사 ✓ 가 보이면 성공', work: ['Actions'],
    example: '보고서를 올릴 때마다 숫자 합계·빠진 칸을 자동으로 확인하기'},
  8: {concept: 'Codespaces — 빌린 컴퓨터', act: '브라우저에서 고치고 PR 열기', result: "공개 앱의 '실내만'이 바르게 보이면 성공", work: ['Codespaces'],
    example: '출장지 PC 에서 설치 없이 브라우저로 이어 작업하기'},
  E: {concept: '릴리스 — 이름 붙인 판', act: '지금 버전에 v1.0 이름 붙이기', result: 'Releases 에 v1.0 이 보이면 성공', work: ['릴리스'],
    example: "'2026 상반기 최종본'을 이름 붙여 보관하고 언제든 다시 꺼내기"},
};

// 3. 빈칸 3단계 — 요청 문구의 [빈칸] 과 따라 하기 기본값. 값은 이 브라우저에만 저장한다.
const BLANKS = [
  ['title', '앱 제목', '주말 어디갈까'],
  ['intro', '소개 문장', '이번 주말, 어디 갈지 고민될 때'],
  ['color', '색', '파란색'],
  ['region', '내 지역', '경상북도 경주시'],
];
// ③ 내 것으로: 실습 끝에 한 번 더, 내 말로. ( ) 안은 내가 직접 쓴다. 자유 구간은 마지막 실습에만.
const MINE = {
  1: "첫 화면의 소개 문장만 내 말투로 바꿔 줘: '(내 말투로 쓴 한 문장)'. 바꾸고 커밋해 줘.",
  2: "README.md 맨 위에 이 앱 소개를 한 줄 넣어 줘: '(내가 쓴 소개)'. 커밋해서 저장소에 올려 줘.",
  3: "공개 주소를 (보낼 사람)에게 보낼 짧은 메시지를 써 줘. [앱 제목] 이 무엇인지 한 줄로.",
  4: "내 업무에서 생긴 요청 하나를 이슈로 만들어 줘: '(요청 한 줄)'. 새 기능이면 enhancement 라벨.",
  5: '대표 색을 [색] 에서 (바꾸고 싶은 색)으로 바꾸는 걸 새 브랜치에서 하고 PR 을 열어 줘. 합치기는 내가 정할게.',
  6: 'PR 하나를 골라 (내가 궁금한 점)을 중심으로 검토 의견만 남겨 줘. 승인이나 합치기는 하지 마.',
  7: '검사에 규칙 하나를 더해 줘: (지키고 싶은 규칙, 예: 설명은 30자 이하). 새 브랜치에서 PR 로 올려 줘.',
  8: 'Codespace 에서 (고치고 싶은 한 줄)을 고치고 새 브랜치에 저장한 뒤 PR 을 열어 줘.',
  9: '자유 구간 — 내 앱에 넣고 싶은 기능 하나: (내가 정한 기능). 이슈 → 브랜치 → PR → 합치기 → v1.1 릴리스까지 순서대로 해 줘.',
};

// 6. 숨은 도전 과제 — 1차 관문(이름 ↔ 설명 잇기)과 2차 관문(휴대폰 웹 게임)
const QUIZ = DICT.map(([k, en, , d]) => ({k, name: `${k}${en !== k ? ` (${en})` : ''}`, d}));
const QUEST = {
  prompt: '모바일에서 흔들면 게이지가 차는 게임, 권한이 없으면 버튼으로도 플레이 가능하게, 성공하면 커밋 메시지가 만들어지게, 깃허브 페이지에 바로 배포 가능한 단일 HTML 파일로 만들어줘.',
  submit: 'https://github.com/studydev/vibe-blanks/issues/new?template=quest.yml',
  showcase: 'https://github.com/studydev/vibe-blanks/issues/new?template=showcase.yml',
  steps: ['GitHub 에 내 공개 저장소를 새로 만든다 (예: shake-game)', '아래 시작 요청 문구로 AI 에게 index.html 하나를 만들게 한다', '휴대폰 장치를 하나 이상 쓰게 다듬는다 — 흔들기·기울기·진동·카메라·소리 무엇이든', '커밋하고 올린 뒤 Pages 를 켠다', '휴대폰으로 공개 주소를 열어 직접 플레이한다', '이슈 양식으로 공개 주소를 제출한다'],
  hints: [
    ['아이폰에서 흔들기·기울기가 안 된다', '아이폰은 버튼을 누른 뒤에 권한을 물어야 한다(DeviceMotionEvent.requestPermission). "시작 버튼을 누르면 동작 센서 권한을 물어 줘"라고 시킨다.'],
    ['센서·카메라가 내 컴퓨터에서는 안 된다', '센서와 카메라는 https 주소에서만 열린다. Pages 주소가 딱 맞다. 컴퓨터에서는 "버튼으로도 플레이"로 시험한다.'],
    ['진동이 안 느껴진다', '진동(navigator.vibrate)은 안드로이드 브라우저에서만 된다. 아이폰은 조용히 넘어가니 화면 효과를 함께 둔다.'],
    ['카메라를 쓰고 싶다', '"카메라 권한을 거절해도 게임이 되게"를 꼭 함께 말한다. 찍은 화면은 저장소에 올리지 않는다.'],
  ],
  judge: '심사는 재미와 참신함으로 한다. 먼저 낸 순서가 아니다. 강사가 직접 해 보고 특별 상을 준다.',
};

const fillOf = vals => Object.fromEntries(BLANKS.map(([k, l, d]) => [l, (vals[k] || '').trim() || d]));
// 요청 문구의 [빈칸] 을 값으로. html=true 면 이미 이스케이프한 글에 쓰고, 채운 값·기본값을 다르게 칠한다
function fill(text, vals = {}, html = false, esc = s => s) {
  const own = fillOf(vals);
  return text.replace(/\[([^\]]{1,12})\]/g, (m, label) => {
    if (!(label in own)) return m;
    if (!html) return own[label];
    const mine = BLANKS.some(([k, l]) => l === label && (vals[k] || '').trim());
    return `<mark class="ph ${mine ? 'fill' : 'dflt'}" title="${esc(label)}">${esc(own[label])}</mark>`;
  });
}
// 7. 사전 준비 페이지(#/prep) — 처음 GitHub 을 쓰는 사람 기준. who: me = 직접, ai = AI 에게 맡기고 승인은 직접
const PREP = {
  parts: [['gh', 'GitHub 준비', '브라우저에서 · 계정과 휴대폰'], ['pc', '내 노트북 PC', 'AI 도구 · 작업 폴더 · git']],
  why: '현장에서 가입·설치를 하면 이메일 인증과 와이파이 때문에 20~30분이 그냥 사라집니다. 집에서 30분만 미리 해 두면, 워크숍에서는 만드는 데만 집중할 수 있어요.',
  steps: [
    {part: 'gh', id: 'account', icon: '👤', who: 'me', min: 5, t: 'GitHub 계정 만들기 (또는 확인)',
      why: '내 작업을 올려 둘 "내 공간"입니다. 저장소와 공개 주소(아이디.github.io)가 모두 이 계정에 붙어요.',
      how: ['계정이 없다면: github.com/signup → 이메일·비밀번호·아이디 입력 → 이메일로 온 숫자 코드 입력', '계정이 있다면: 로그인이 되는지, 비밀번호가 기억나는지 확인. 2단계 인증을 켜 두었다면 인증 앱이 있는 휴대폰을 챙기기', '아이디는 공개 주소에 그대로 들어가요(예: hong-gildong.github.io). 회사 사람이 봐도 괜찮은 이름으로'],
      link: ['GitHub 가입하기', 'https://github.com/signup'], done: 'github.com 오른쪽 위에 내 프로필 동그라미가 보인다'},
    {part: 'gh', id: 'email', icon: '✉️', who: 'me', min: 2, t: '이메일 가리기',
      why: '실습 저장소는 누구나 볼 수 있어요. 저장할 때마다 기록에 이메일이 찍히는데, 진짜 이메일 대신 GitHub 이 주는 가림 주소가 찍히게 합니다.',
      how: ['github.com → 오른쪽 위 프로필 → Settings → 왼쪽 Emails', '"Keep my email addresses private" 에 체크', '바로 아래 보이는 …@users.noreply.github.com 주소를 복사해 메모장에 붙여 두기(실습 1 에서 씁니다)'],
      link: ['이메일 설정 열기', 'https://github.com/settings/emails'], done: 'noreply 주소를 메모해 두었다'},
    {part: 'gh', id: 'phone', icon: '📱', who: 'me', min: 0, t: '휴대폰 챙기기',
      why: '내가 만든 앱을 공개 주소로 열어 보고, 친구에게 보내 볼 거예요. GitHub 2단계 인증·이메일 확인도 이 휴대폰에서 해요.',
      how: ['충전해 오기. 이메일·2단계 인증 앱도 이 휴대폰에서 열려요'], done: '휴대폰 브라우저가 열린다'},
    {id: 'tool', part: 'pc', icon: '🤖', who: 'me', min: 10, t: 'AI 코딩 도구 하나 준비',
      why: '이 워크숍에서 코드는 AI 가 씁니다. 나는 말로 시키고, AI 가 하려는 일을 읽고 승인하고, 결정해요. 셋 중 하나만 있으면 됩니다.',
      choices: [['GitHub Copilot', 'VS Code 안에서 · GitHub 계정으로 바로 로그인 · 무료 플랜이 있어 처음이면 추천'], ['Codex', 'ChatGPT 데스크톱 앱 → Codex · 모델 GPT-6.2 Sol · High · ChatGPT 요금제가 필요해요'], ['Claude Code', 'Claude 데스크톱 앱의 코드(</>) 화면 · 모델 Sonnet 5.5 · High · Claude 유료 요금제가 필요해요']],
      how: ['고른 도구의 앱을 설치하고 로그인만 해 두기(Copilot 은 VS Code, Codex 는 ChatGPT 앱, Claude Code 는 Claude 앱)', 'Copilot 이라면: VS Code 왼쪽 아래 사람 모양 → GitHub 로 로그인 → 위쪽 채팅 아이콘으로 채팅 열기 → 채팅 아래 모드를 Agent(에이전트)로', '회사 컴퓨터는 설치가 막혀 있을 수 있어요. 가능하면 개인 노트북으로'],
      link: ['VS Code 받기', 'https://code.visualstudio.com/'], done: '고른 도구에 로그인되어 채팅창이 보인다'},
    {id: 'project', part: 'pc', icon: '📁', who: 'me', min: 3, t: '작업 폴더 만들고 AI 도구에서 열기',
      why: 'AI 는 "지금 열린 폴더" 안에서만 일해요. 워크숍에서 앱을 처음부터 만들 빈 폴더를 하나 만들어 AI 도구에 연결합니다. 폴더 이름은 편한 대로(예: github-lab), 영어·숫자·하이픈(-)이면 안전해요.',
      tools: [
        {name: 'Copilot · VS Code', how: ['File → Open Folder(폴더 열기)', '창에서 새 폴더 만들기 → 이름(예: github-lab) → 열기', '"이 폴더의 작성자를 신뢰합니까?" → 예, 신뢰함', '채팅 열고 모드가 Agent 인지 확인']},
        {name: 'Codex · ChatGPT 앱', how: ['ChatGPT 앱에서 Codex 로 이동', '프로젝트 만들기 → 이름 입력(예: github-lab)', '소스 폴더가 "이 컴퓨터"인지 확인 → 폴더 추가 → 같은 이름으로 새 폴더 만들어 선택 → 프로젝트 만들기', '새 폴더라 "이 폴더를 신뢰할까요?" 라고 물으면 확인', '입력창 아래 모델을 GPT-6.2 Sol, 추론 High 로 맞추기', '입력창 위에 "이 컴퓨터"와 내 프로젝트가 보이면 시작'],
          img: ['img/prep/codex-project.webp', 'Codex 의 프로젝트 만들기 창: 이름 github-lab, 소스 폴더 이 컴퓨터의 github-lab']},
        {name: 'Claude Code · Claude 앱', how: ['Claude 앱 왼쪽 위에서 코드(</>) 화면으로', '새로 만들기', '입력창 아래 폴더 단추 → 새 폴더(예: github_lab) 만들어 선택', '옆 단추가 "로컬"인지 확인(이 컴퓨터에서 실행)', '오른쪽 모델을 Sonnet 5.5, 높음(High) 으로 맞추기', '폴더를 처음 열면 신뢰할지 물어요 → 확인'],
          img: ['img/prep/claude-project.webp', 'Claude Code 새 세션: 입력창 아래 폴더 github_lab, 로컬, 모델'], img0: ['img/prep/claude-tab.webp', 'Claude 앱 왼쪽 위: 채팅·코드(</>) 전환 단추와 새로 만들기']},
      ],
      ask: '이 폴더에 무엇이 있어? 그리고 지금 폴더 위치를 알려 줘.',
      done: 'AI 가 "비어 있어요" 와 폴더 위치를 알려 준다'},
    {part: 'pc', id: 'git', icon: '🧰', who: 'ai', min: 5, t: 'git · gh 설치 — AI 에게 맡기기',
      why: 'git 은 "저장 기록"을 남기는 도구, gh 는 GitHub 과 이야기하는 도구예요. 설치 방법을 몰라도 AI 에게 시키면 됩니다. 처음으로 AI 의 승인 창을 만나는 단계예요.',
      ask: 'git 이랑 GitHub CLI(gh)가 깔려 있는지 보고, 없으면 설치해 줘. 명령을 실행하기 전에 무슨 명령인지 먼저 쉽게 설명해 줘.',
      how: ['AI 가 "이 명령을 실행할까요?" 하고 물으면, 무엇을 설치하는지 읽고 허용', '컴퓨터 비밀번호(관리자 비밀번호)를 물으면 직접 입력. 채팅창에는 절대 쓰지 않기', '무슨 명령인지 모르겠으면 "이 명령이 뭐 하는 거야?" 라고 물어보기'],
      done: 'AI 가 git version … , gh version … 두 줄을 보여 준다'},
    {part: 'pc', id: 'login', icon: '🔑', who: 'ai', min: 3, t: 'GitHub 에 연결 — AI 가 열고, 허용은 직접',
      why: 'AI 가 내 GitHub 에 저장소를 만들고 올리려면 "출입증"이 필요해요. 출입증 발급은 브라우저에서 내가 직접 허용합니다.',
      ask: 'GitHub CLI 로 내 GitHub 계정에 로그인해 줘. 나중에 자동 검사 파일도 올릴 수 있게 workflow 권한도 같이 받아 줘.',
      how: ['AI 가 보여 주는 8자리 코드를 복사 → 브라우저가 열리면 코드 붙여 넣기 → Authorize(허용)', '출입증(토큰)은 gho_ 로 시작하는 긴 비밀 글자예요. "토큰 보여 줘" 라고 하지 않고, 어디에도 붙여 넣지 않기'],
      done: '"로그인 상태 보여 줘" → 내 아이디와 Logged in 이 보인다'},
    {part: 'pc', id: 'check', icon: '✅', who: 'ai', min: 1, t: '마지막 점검 — 한 번에 확인',
      why: '빠진 게 없는지 AI 에게 한 번에 점검을 맡겨요. 문제가 있으면 워크숍 전에 알 수 있어요.',
      ask: '워크숍 준비 점검해 줘: git 과 gh 버전, gh 로그인 상태(아이디만), 지금 열린 폴더 위치. 토큰 값은 보여 주지 마.',
      done: '세 가지가 모두 OK'},
  ],
  stuck: [
    ['이메일 인증 코드가 안 와요', '스팸함을 보고, 1분 뒤 "다시 보내기". 회사 메일이 막혀 있으면 개인 메일로 가입해요.'],
    ['회사 컴퓨터라 설치가 안 돼요', '개인 노트북을 가져오세요. 브라우저만 되면 실습 8(Codespaces)처럼 브라우저에서 따라 할 수 있는 부분도 있어요.'],
    ['AI 가 설치 명령을 실패했어요', '실패한 메시지를 그대로 두고 "왜 실패했어? 다른 방법 알려 줘" 라고 물어보세요. Windows 는 git-scm.com, cli.github.com 에서 설치 파일을 직접 받아도 돼요.'],
    ['승인 창이 겁나요', '"이 명령이 내 컴퓨터에서 무엇을 바꿔?" 라고 먼저 물어보세요. 모르는 건 허용하지 않아도 됩니다.'],
    ['AI 의 로그인 화면이 멈췄어요', '터미널을 직접 열어 gh auth login 을 입력하고 GitHub.com → HTTPS → 브라우저로 로그인 순서로 골라요.'],
  ],
};
window.WORK = {DICT, word, FOCUS, BLANKS, MINE, QUIZ, QUEST, PREP, fill};
})();
