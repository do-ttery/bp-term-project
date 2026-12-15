# 학습 계획 관리

공부할 내용을 계획으로 등록하고 마감일과 진행 상태(할 일 · 진행 중 · 완료)를 관리하는 웹 서비스입니다.
로그인한 사용자는 자신의 계획만 보고 수정할 수 있으며, 달성률과 마감까지 남은 날(D-day)로 진행 상황을 확인합니다.

- **배포 주소**: http://s.jedutools.io:23043
- **기술**: React 19 · Vite 8 · React Router 7 · Firebase Authentication · Cloud Firestore
- **배포**: JCloud (Ubuntu 24.04 + nginx)

![메인 화면](docs/screenshots/U02_ui_main.png)

---

## 주요 기능

| 기능 | 내용 |
|---|---|
| 회원가입 / 로그인 / 로그아웃 | Firebase Authentication(이메일·비밀번호). 로그인하지 않으면 목록 화면에 들어갈 수 없음 |
| 계획 등록 | 제목(1~50자), 마감일(필수), 메모(선택, 200자 이하) |
| 계획 수정 / 삭제 | 삭제 전 확인창 표시 |
| 상태 변경 | 할 일 → 진행 중 → 완료, 완료된 계획은 '다시 진행'으로만 되돌림 |
| 달성 현황 | 달성률(완료/전체), 상태별 개수, 기한이 지난 계획 수 |
| 목록 보기 | 상태별 필터 탭, 정렬(마감일 · 상태 · 제목 · 최근 등록), D-day 표시 |
| 실시간 반영 | Firestore `onSnapshot` 구독. 새로고침해도 데이터 유지 |

### 서비스 규칙

1. **완료된 계획은 내용을 수정할 수 없다.** 수정이 필요하면 먼저 '다시 진행'으로 되돌린다.
2. **완료되지 않은 계획끼리는 같은 제목을 쓸 수 없다.**
3. **마감일은 오늘 이후여야 한다.** (수정할 때는 마감일을 바꾼 경우에만 검사)
4. 새 계획은 항상 '할 일' 상태로 시작한다.

모든 규칙은 도메인·서비스 계층에서 검사합니다. 이 중 **본인 데이터만 접근, 허용 필드·길이, 생성 시 '할 일' 상태, 완료 잠금(1·4번)**은
**Firestore Security Rules에서도** 검사하므로, 화면을 거치지 않고 API로 직접 요청해도 어길 수 없습니다.

---

## 실행 방법

### 1. 준비

- Node.js 24 이상
- Firebase 프로젝트 (Authentication · Firestore 사용)

### 2. Firebase 설정

1. Firebase 콘솔에서 프로젝트를 만들고 **웹 앱**을 추가합니다.
2. **Authentication → 로그인 방법**에서 **이메일/비밀번호**를 사용 설정합니다.
3. **Firestore Database**를 만듭니다.
4. **Firestore → 규칙**에 저장소의 [`firestore.rules`](firestore.rules) 내용을 붙여넣고 **게시**합니다.
5. 배포하는 경우 **Authentication → 설정 → 승인된 도메인**에 배포 도메인(예: `s.jedutools.io`)을 추가합니다.

### 3. 환경변수

`.env.example`을 복사해 `.env.local`을 만들고, Firebase 콘솔 **프로젝트 설정 → 내 앱**의 `firebaseConfig` 값을 채웁니다.

```bash
cp .env.example .env.local
```

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

`.env.local`은 `.gitignore`에 포함되어 저장소에 올라가지 않습니다.

### 4. 설치와 실행

```bash
npm ci            # 의존성 설치
npm run dev       # 개발 서버 (http://localhost:5173)
npm run build     # 배포용 빌드 → dist/
npm run preview   # 빌드 결과 미리보기
```

---

## 테스트와 검증

| 명령 | 내용 |
|---|---|
| `npm test` | 단위 테스트 35개 (vitest): 상태 전이, Plan 엔티티, 입력 검증, 달성률·정렬, PlanService 규칙, 날짜 표시 |
| `npm run lint` | 정적 검사 (oxlint) |
| `npm run verify:rules` | Security Rules 직접 요청 검증 (아래 참고) |

### Security Rules 검증

화면을 거치지 않고 Firebase REST API로 직접 요청을 보내 **비로그인 사용자 · 본인 · 다른 사용자**의 접근을 확인합니다.
테스트 계정 2개(A, B)가 필요하며, 계정 정보는 저장소에 두지 않고 환경변수로만 넘깁니다.

```bash
RULES_A_EMAIL=... RULES_A_PASSWORD=... RULES_B_EMAIL=... RULES_B_PASSWORD=... npm run verify:rules
```

결과는 [`docs/rules-verification-result.md`](docs/rules-verification-result.md)에 저장됩니다. (현재 **15/15 통과**)

### 검증 기록

[`docs/verification.md`](docs/verification.md)에 다음 기록이 있습니다. 캡처는 [`docs/screenshots/`](docs/screenshots/)에 있습니다.

- 화면 동작 검증 V01~V14 (로컬)
- 배포 환경 검증 D00~D06 (JCloud)
- UI 개편 후 재확인 U01~U06 (JCloud)
- 권한 검증 R00~R10
- 발견한 문제와 해결 I01~I03

### CI (GitHub Actions)

`main` 브랜치에 push하거나 PR을 만들면 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)이 **lint → test → build**를 실행합니다.

---

## 배포 (JCloud)

서버에는 nginx가 설치되어 있고, 빌드 결과(`dist/`)를 `/var/www/term-project`에 올려 정적 파일로 제공합니다.
React Router(BrowserRouter)를 쓰기 때문에, 새로고침해도 404가 나지 않도록 모든 경로를 `index.html`로 돌려줍니다.
설정은 [`deploy/nginx.conf`](deploy/nginx.conf)에 있습니다.

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

재배포는 명령 하나로 합니다. 빌드 → rsync 업로드 → 응답 확인(`/`, `/login`, 없는 경로가 모두 200인지)을 차례로 실행합니다.

```bash
npm run deploy
```

접속 정보는 환경변수(`DEPLOY_HOST`, `DEPLOY_SSH_PORT`, `DEPLOY_USER`, `DEPLOY_KEY`, `DEPLOY_PATH`)로 바꿀 수 있습니다.
SSH 키 파일은 저장소에 포함하지 않습니다. 스크립트: [`scripts/deploy.sh`](scripts/deploy.sh)

---

## 프로젝트 구조

계층을 나누어 화면이 Firebase를 직접 다루지 않도록 했습니다.

```
src/
├── domain/        # 순수 규칙 (Firebase·React에 의존하지 않음)
│   ├── Plan.js            계획 엔티티 + PlanFactory
│   ├── planStates.js      상태별 허용 동작 (State)
│   ├── validators.js      입력 검증
│   ├── sortStrategies.js  정렬 방식 (Strategy)
│   ├── progress.js        달성률 계산
│   ├── dates.js           날짜 · D-day 표시
│   └── errors.js          AppError + ErrorFactory
├── data/          # Firestore 접근
│   ├── FirestorePlanRepository.js  (Repository)
│   ├── InMemoryPlanRepository.js   테스트용 저장소
│   └── planAdapter.js              Firestore 문서 ↔ Plan 변환 (Adapter)
├── services/      # 화면이 호출하는 창구 (Facade)
│   ├── PlanService.js     계획 규칙 검사 + 저장
│   ├── AuthService.js     로그인 · 회원가입 · 로그아웃
│   └── container.js       서비스 생성
├── lib/firebase.js        Firebase 앱 1개만 생성 (Singleton)
├── context/ hooks/        인증 상태 · 계획 목록 구독 (Observer)
├── routes/                로그인 필요 화면 보호 (Proxy)
├── pages/ components/     화면
└── index.css
tests/                     단위 테스트
scripts/                   권한 검증 · 배포 스크립트
firestore.rules            Security Rules
```

### 적용한 디자인 패턴 (9종)

| 패턴 | 위치 | 역할 |
|---|---|---|
| Singleton | `src/lib/firebase.js` | Firebase 앱 · Auth · Firestore 인스턴스를 하나만 만들어 공유 |
| Factory | `src/domain/Plan.js`, `src/domain/errors.js` | 새 계획 생성(`PlanFactory`), Firebase 오류를 한국어 `AppError`로 변환(`ErrorFactory`) |
| State | `src/domain/planStates.js` | 상태별 수정 가능 여부와 다음 상태를 객체로 분리 (완료 → 수정 불가) |
| Strategy | `src/domain/sortStrategies.js` | 정렬 방식을 교체 가능한 객체로 분리 |
| Adapter | `src/data/planAdapter.js` | Firestore 문서(Timestamp)와 도메인 객체(Date) 사이 변환 |
| Repository | `src/data/FirestorePlanRepository.js` | 저장소 접근을 인터페이스로 감춤, 테스트에서는 메모리 저장소로 교체 |
| Facade | `src/services/PlanService.js`, `AuthService.js` | 화면은 서비스만 호출, 검증 · 규칙 · 저장 · 오류 변환을 한곳에서 처리 |
| Observer | `src/context/AppProviders.jsx`, `src/hooks/usePlans.js` | 로그인 상태(`onAuthStateChanged`)와 목록(`onSnapshot`) 변경을 구독 |
| Proxy | `src/routes/ProtectedRoute.jsx` | 보호된 화면 앞에서 로그인 여부를 확인하고 없으면 `/login`으로 보냄 |

---

## Firestore 데이터

컬렉션 `plans` — 문서 1개 = 계획 1개

| 필드 | 타입 | 설명 |
|---|---|---|
| `ownerId` | string | 작성자 uid (본인만 읽기·쓰기) |
| `title` | string | 1~50자 |
| `memo` | string | 200자 이하 |
| `status` | string | `todo` / `in_progress` / `done` |
| `dueDate` | string | `YYYY-MM-DD` |
| `createdAt` / `updatedAt` | timestamp | 서버 시간 |
| `completedAt` | timestamp \| null | 완료 시각 (완료가 아니면 null) |
