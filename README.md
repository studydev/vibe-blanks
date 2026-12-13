# 바이브 코딩의 빈칸

AI 챌린저스 워크숍(2026-12-12)용 웹툰·애니메이션·실습 사이트의 배포본입니다. [웹툰](https://studydev.github.io/vibe-blanks/site/#/ep/1) · [애니메이션 1화](https://studydev.github.io/vibe-blanks/site/#/animation/1)

- 바이브 코딩 실습: 웹툰 「주말 어디갈까」와 같은 순서로, 내 AI 도구에 말로 시키며 GitHub 을 씁니다.
- 확장판 「GitHub 직접 익히기」: [GitHub 첫걸음](https://github.studydev.com/)의 레슨(실습 교재 GitHub Skills(MIT) 한글판 skills-kr)을 같은 형식으로 담았습니다.
- 진행 기록은 브라우저(localStorage)에만 남고, 어디로도 보내지 않습니다.

이 저장소는 배포본이라 직접 고치지 않습니다. 원본에서 `node scripts/build-dist.mjs` 로 다시 만듭니다.

## 배포

- PR 을 열면 **사이트 점검** Actions 가 파일·문법(`scripts/check-dist.mjs`)과 모든 화면(`scripts/check-site.mjs`, 넓은 화면·휴대폰)을 확인합니다.
- main 에 합치면 **Pages 배포** Actions 가 점검을 한 번 더 통과한 뒤 GitHub Pages 로 배포합니다.
