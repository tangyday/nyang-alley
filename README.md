# 냥냥, 불 켜진 골목 · Cloudflare 친구 모드 (v0.12)

기존 v0.11의 마을, 캐릭터 꾸미기, 코코·나나 상호작용에 **Cloudflare Workers + SQLite Durable Object** 서버를 추가한 버전입니다. Node 서버나 별도 데이터베이스 생성이 필요하지 않습니다. 게임 화면과 API를 같은 주소에서 제공하므로 복잡한 서버 주소나 API 키 입력이 없습니다.

## 1. GitHub에 올리기

1. 이 ZIP을 풀고 **새 GitHub 저장소**를 만들어요(예: `nyang-alley`). 기존 냠플레이 사이트를 덮어쓰지 않아요.
2. 압축을 푼 내부 파일과 폴더를 그대로 전부 업로드합니다. 폴더 구조를 변경하지 마세요.
3. 루트에는 `index.html`, `wrangler.jsonc`, `worker.js`, `package.json`, `package-lock.json`, `assets/`, `src/`가 있어요. 최상위 index.html은 GitHub Pages 혼자 산책용이고, Workers는 assets/index.html을 실제 게임 화면으로 제공해요.

## 2. Cloudflare에 배포

1. [Cloudflare 대시보드](https://dash.cloudflare.com/) 로그인 → **Workers & Pages** → **Create application** → GitHub 저장소 연결.
2. 프로젝트를 Pages가 아닌 **Worker**로 생성하세요. 이름은 `nyang-alley` (wrangler.jsonc의 name과 동일해야 해요).
3. Production branch: main, Root directory: 저장소 최상위(기본값), Build command: 비워두기, Deploy command: `npx wrangler deploy`. 프론트엔드가 이미 빌드되어 있어 별도 빌드가 필요하지 않아요.
4. Save and Deploy. 생성된 **...workers.dev** 주소로 접속합니다. Pages의 pages.dev 주소 대신 이 주소가 실제 친구 접속용이에요.
5. 첫 배포에서 SQLite 기반 Durable Object가 자동 생성됩니다. 수동으로 D1 데이터베이스나 API 키를 만들 필요가 없습니다.
6. Worker 설정의 Git 저장소 연결을 유지하면 이후 파일을 수정해 GitHub에 올릴 때 자동 배포됩니다.

공식 가이드: https://developers.cloudflare.com/workers/ci-cd/builds/
설정/무료 한도: https://developers.cloudflare.com/durable-objects/platform/pricing/

## 3. 친구와 테스트

- 먼저 Worker 주소 뒤에 `/api/health`를 붙여 열어 봅니다. `{"ok":true,"online":true,"host":"cloudflare"}`가 표시되면 연결 준비 완료.
- 서로 다른 휴대폰 또는 브라우저에서 같은 Worker 주소 접속 → 캐릭터 만들기 → 친구 → 각자 회원가입 → 초대 코드를 상대에게 보내 친구 추가. 다른 사이트의 비밀번호를 재사용하지 마세요.
- 친구 목록에 상대가 보이면 집 방문 또는 같은 마을 이동. 같은 장소에서 상대 캐릭터가 움직이고 채팅이 전달됩니다. 친구에게만 위치가 표시되고 친구 삭제 시 접근이 차단됩니다.
- 계정·아바타·친구 목록은 영구 저장, 실시간 위치와 채팅 큐는 임시 저장입니다. 재배포/재시작 후에는 다시 접속하면 됩니다. 로그인은 24시간 유효하며 비밀번호 재입력으로 계정을 삭제할 수 있어요.
- 무료 플랜에서는 Workers/Durable Objects 일일 호출량 등 한도가 있어요. 친구 몇 명의 테스트를 먼저 권장하고, 사용자가 많아지면 사용량을 확인하세요. 무료 한도 초과 시 서비스가 일시 제한됩니다. 이 버전은 화면이 켜진 상태에서 약 0.65초 간격으로 통신합니다.
- 현재는 소규모 지인 베타용입니다. 대규모 공개 서비스 전에는 개인정보 안내/비밀번호 재설정/신고 및 운영 정책/보안 점검을 추가하세요.

## 4. 개발자용 로컬 테스트

Node.js 20+에서 `npm ci` → `npm run dev`. 실제 Cloudflare 계정으로 업로드하기 전 로컬 Workers 런타임에서 동작 확인 가능. 게임 코드 수정 후 `npm run build`로 번들 재생성. API는 `worker.js`에서 관리합니다.

주의: GitHub Pages만 사용하면 서버 코드가 실행되지 않으므로 혼자 산책만 가능합니다. 실제 접속은 Workers 주소로 해주세요.
