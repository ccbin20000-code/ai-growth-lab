# AI 우리 아이 성장 연구소 (AI GROWTH LAB)

> **공부도, 꿈도, 습관도 매일 한 뼘씩 성장합니다.**
> 하루의 노력이 별이 되고, 모인 별이 꿈이 됩니다.

- **개발 브랜드**: BIN.AI.STUDIO
- **공개 배포 주소**: https://bin-ai-growth-lab.netlify.app
- **배포 지원**: Google AI Studio Build + Netlify (Netlify Functions 포함)

## 주요 기능

1. **회원가입 없는 체험 모드**: 가상 프로필(꿈나무 · 초5 · 뮤지컬 배우 지망)과 LocalStorage + IndexedDB 기반 브라우저 영구 저장(초기화 지원).
2. **별도의 미션 설정 연구소**: 월요일~일요일 독립 요일별 미션 등록·수정·삭제·복사·순서 변경·휴식일 설정·특정 날짜 특별 미션·추천 미션(부모님 승인 후 적용).
3. **오늘의 성장 미션**: 한국 표준시(Asia/Seoul) 기준 자동 요일 표시, 사진 없이 즉시 완료 체크, 선택적 사진 첨부(자동 압축·메타데이터 제거·IndexedDB 저장), 완료 취소 및 포인트 중복 방지.
4. **성장 포인트(GP/XP) · 칭찬 스티커 20종 · 성장 나무 · 소원 상점**: GP 차감 시 XP와 성장 레벨 유지, 부모님 승인 절차 지원.
5. **9개 성장 연구소 + 성장 도우미 쑥쑥이 + 학부모 관리**: 국어·영어·수학·예체능·글쓰기·생각·발표·마음·꿈 연구소. 외부 AI 연결이 불가능하거나 이용약관상 제한된 경우에도 프로그램 제공 기본 학습 문제·연산·단어 퀴즈·규칙 기반 도구를 명확히 구분해 이용할 수 있습니다.
6. **성장 달력 & 주간/월간 성장 리포트**: 실제 저장 데이터 기반 Recharts 시각화 및 인쇄/PDF 저장 지원.

## 실행 방법

```bash
npm install
npm run dev
```

## Netlify 배포 설정 (`bin-ai-growth-lab`)

- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Functions Directory**: `netlify/functions`

### 환경변수 설정

- `GEMINI_API_KEY`: Google Gemini API 키 (서버/Netlify Functions 전용, 브라우저 노출 금지)
- `GEMINI_MODEL`: 사용할 지원 Gemini 모델명 (기본값: `gemini-4-hydrogen`)
- `ALLOW_VERIFIED_ENTERPRISE_AI` (선택, 기본 `false`): 일반 개발자용 Gemini API 이용약관은 만 18세 미만 대상 서비스 사용을 제한합니다. 아동 대상 공개 서비스에서는 기본값(`false`)을 유지해야 하며, 아동 교육 서비스에 적합한 엔터프라이즈·교육 계약 환경에서만 활성화해야 합니다.
- `VITE_FIREBASE_*` (선택): 실제 가족 계정 및 Cloud Firestore 동기화 연동 시 설정
