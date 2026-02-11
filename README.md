# PUBG 디스코드 클랜 가입 신청 웹 애플리케이션

배틀그라운드(PUBG) 디스코드 서버 클랜 가입 신청을 위한 웹 애플리케이션입니다.

## 🎮 기능

- 📝 클랜 가입 신청서 작성
- ✅ 실시간 폼 유효성 검사
- 🚀 Discord Webhook을 통한 자동 알림
- 📱 반응형 디자인
- 🔒 서버리스 함수를 통한 보안 처리

## 🛠 기술 스택

- **Frontend**: React + Vite
- **Backend**: Netlify Functions (Serverless)
- **Hosting**: Netlify
- **Integration**: Discord Webhook

## 📁 프로젝트 구조

```
pubg-discord-recruitment/
├── netlify/
│   └── functions/
│       └── submit.js          # Discord Webhook 처리 함수
├── public/
│   └── vite.svg
├── src/
│   ├── App.jsx                # 메인 React 컴포넌트
│   ├── App.css                # 스타일시트
│   └── main.jsx               # React 엔트리 포인트
├── .env.example               # 환경 변수 예시
├── index.html                 # HTML 템플릿
├── netlify.toml               # Netlify 설정
├── package.json               # 프로젝트 의존성
├── vite.config.js             # Vite 설정
└── README.md                  # 이 파일
```

## 🚀 로컬 개발 환경 설정

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

```bash
# .env.example을 .env로 복사
cp .env.example .env
```

`.env` 파일을 열고 Discord Webhook URL을 설정:

```
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
```

### 3. Discord Webhook 생성 방법

1. Discord 서버 설정 → **연동** → **웹후크** 클릭
2. **새 웹후크** 버튼 클릭
3. 웹후크 이름 설정 (예: "클랜 신청 알림")
4. 메시지를 받을 채널 선택
5. **웹후크 URL 복사** 클릭
6. 복사한 URL을 `.env` 파일에 붙여넣기

### 4. Netlify CLI 설치 (로컬 테스트용)

```bash
npm install -g netlify-cli
```

### 5. 로컬 서버 실행

**방법 1: Netlify CLI 사용 (권장)**
```bash
netlify dev
```
- 브라우저에서 `http://localhost:8888` 접속
- 프론트엔드와 서버리스 함수 모두 테스트 가능

**방법 2: Vite만 실행 (프론트엔드만)**
```bash
npm run dev
```
- 브라우저에서 `http://localhost:5173` 접속
- 주의: 서버리스 함수는 동작하지 않음

## 🌐 Netlify 배포 방법

### 1. GitHub 저장소 연결

1. [Netlify](https://www.netlify.com/) 로그인
2. **Sites** → **Add new site** → **Import an existing project**
3. GitHub 선택 후 저장소 연결
4. 빌드 설정 확인:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`

### 2. 환경 변수 설정 (중요!)

1. Netlify 사이트 대시보드 접속
2. **Site settings** → **Environment variables**
3. **Add a variable** 클릭
4. 다음 변수 추가:
   - **Key**: `DISCORD_WEBHOOK_URL`
   - **Value**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
5. **Create variable** 클릭

### 3. 배포

- GitHub에 push하면 자동으로 배포됨
- 또는 Netlify 대시보드에서 **Trigger deploy** 클릭

### 4. CLI로 배포 (선택사항)

```bash
# Netlify 로그인
netlify login

# 사이트 연결
netlify link

# 프로덕션 배포
netlify deploy --prod
```

## 🔧 환경 변수

| 변수명 | 설명 | 필수 |
|--------|------|------|
| `DISCORD_WEBHOOK_URL` | Discord Webhook URL | ✅ |

## 📋 API 엔드포인트

### POST `/.netlify/functions/submit`

클랜 가입 신청서를 Discord로 전송합니다.

**요청 본문:**
```json
{
  "discordNickname": "Player#1234",
  "ingameNickname": "PUBG_Master",
  "age": "25",
  "tier": "플래티넘",
  "playstyle": "공격적 (프래깅)",
  "availableTime": "평일 저녁 8시 ~ 12시",
  "introduction": "안녕하세요! 함께 즐겁게 게임하고 싶습니다."
}
```

**응답:**
```json
{
  "success": true,
  "message": "신청이 정상적으로 접수되었습니다."
}
```

## 🔒 보안

- Discord Webhook URL은 서버리스 함수에서만 접근 가능
- 프론트엔드 코드에 절대 노출되지 않음
- Rate limiting 적용 (1분당 5회 제한)
- 입력값 검증 및 sanitization 적용

## 📱 스크린샷

### 신청서 폼
(배포 후 스크린샷 추가)

### Discord 알림
(배포 후 스크린샷 추가)

## 📄 라이선스

MIT License

---

Made with ❤️ for PUBG players
