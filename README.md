# AI 우리 아이 성장 연구소 (AI GROWTH LAB)

> **공부도, 꿈도, 습관도 매일 한 뼘씩 성장합니다.**
> 하루의 노력이 별이 되고, 모인 별이 꿈이 됩니다.

- **개발 브랜드**: BIN.AI.STUDIO
- **제작 목적**: 2026년 세종사이버대학교 AI학과 공모전 출품작 (주제: 일상의 편리를 위한 AI 서비스 개발)
- **배포 지원**: Google AI Studio Build + Netlify (Netlify Functions 포함)

## 주요 기능

1. **회원가입 없는 공모전 체험 모드**: 심사위원이 즉시 체험할 수 있는 가상 프로필(꿈나무 · 초5 · 뮤지컬 배우 지망)과 LocalStorage + IndexedDB 기반 브라우저 영구 저장(초기화 지원).
2. **별도의 미션 설정 연구소**: 월요일~일요일 독립 요일별 미션 등록·수정·삭제·복사·순서 변경·휴식일 설정·특정 날짜 특별 미션·Gemini AI 주간 미션 추천(부모님 승인 후 적용).
3. **오늘의 성장 미션**: 한국 표준시(Asia/Seoul) 기준 자동 요일 표시, 사진 없이 즉시 완료 체크, 선택적 사진 첨부(자동 압축·메타데이터 제거·IndexedDB 저장), 완료 취소 및 포인트 중복 방지.
4. **성장 포인트(GP/XP) · 칭찬 스티커 20종 · 성장 나무 · 소원 상점**: GP 차감 시 XP와 성장 레벨 유지, 10단계 보상 승인 절차.
5. **9개 AI 성장 연구소 + AI 성장 도우미 쑥쑥이 + AI 학부모 코칭**: 국어·영어·수학·예체능·글쓰기·생각·발표·마음·꿈 연구소 및 실제 기록 기반 학부모 코칭.
6. **성장 달력 & 주간/월간 성장 리포트**: 실제 저장 데이터 기반 Recharts 시각화 및 인쇄/PDF 저장 지원.

## 실행 방법

```bash
npm install
npm run dev
```

## Netlify 배포 설정

- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Functions Directory**: `netlify/functions`

### 환경변수 설정

- `GEMINI_API_KEY`: Google Gemini API 키 (서버/Netlify Functions 전용, 브라우저 노출 금지)
- `GEMINI_MODEL`: 사용할 Gemini 모델명 (기본값: `gemini-4-hydrogen`)
- `VITE_FIREBASE_*` (선택): 실제 가족 계정 및 Cloud Firestore 동기화 연동 시 설정
