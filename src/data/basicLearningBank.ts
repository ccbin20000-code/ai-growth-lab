import type { DayOfWeek, MissionCategory } from '../types/growth';

/* -------------------------------------------------------------------------- */
/* Program-provided Basic Learning Bank (Explicitly NOT Generative AI)        */
/* Used when external AI is unavailable or restricted under age/ToS rules.    */
/* -------------------------------------------------------------------------- */

export interface BasicKoreanQuizSet {
  title: string;
  passage: string;
  questions: Array<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }>;
}

export const BASIC_KOREAN_BANK: Record<string, BasicKoreanQuizSet[]> = {
  '독해 지문': [
    {
      title: '작은 습관이 만드는 큰 무대',
      passage:
        '무대 위에서 멋지게 노래하고 춤추는 배우들도 처음부터 완벽했던 것은 아닙니다. 매일 아침 10분씩 발음을 연습하고, 거울을 보며 표정을 다듬는 작은 노력이 차곡차곡 쌓여 큰 자신감이 됩니다.\n\n실수하는 날이 있어도 괜찮습니다. 중요한 것은 실수 때문에 멈추지 않고, "어디를 조금 더 연습하면 좋을까?" 하고 스스로 질문해 보는 마음입니다. 어제보다 한 걸음 더 나아가려는 꾸준함이 결국 꿈을 현실로 만듭니다.',
      questions: [
        {
          question: '이 글의 중심 생각으로 가장 알맞은 것은 무엇인가요?',
          options: [
            '무대 위에서는 한 번도 실수하면 안 된다.',
            '매일 조금씩 이어 가는 꾸준한 노력이 꿈과 자신감을 만든다.',
            '아침보다는 밤에 연습하는 것이 훨씬 효과적이다.',
            '재능이 뛰어난 사람만 배우가 될 수 있다.',
          ],
          answerIndex: 1,
          explanation: '글 전체에서 매일 10분씩 쌓이는 작은 습관과 꾸준한 도전의 중요성을 강조하고 있어요.',
        },
        {
          question: '글쓴이가 실수했을 때 권하는 태도로 알맞은 것은 무엇인가요?',
          options: [
            '실수가 부끄러우니 연습을 그만둔다.',
            '다른 친구와 나를 비교하며 속상해한다.',
            '어디를 더 연습하면 좋을지 스스로 질문해 본다.',
            '거울을 보지 않고 빠르게 넘어간다.',
          ],
          answerIndex: 2,
          explanation: '둘째 문단에서 실수하더라도 스스로 개선할 점을 질문해 보는 태도가 중요하다고 했어요.',
        },
        {
          question: '이 글에 나온 "차곡차곡"과 바꿔 쓰기 가장 자연스러운 말은 무엇인가요?',
          options: ['갑자기', '하나씩 차례대로', '대충대충', '시끄럽게'],
          answerIndex: 1,
          explanation: '"차곡차곡"은 물건이나 노력이 가지런히 하나씩 쌓이는 모습을 나타내는 말이에요.',
        },
      ],
    },
    {
      title: '도서관에서 만난 우주 여행',
      passage:
        '지민이는 비 오는 토요일마다 동네 도서관에 갑니다. 책장을 천천히 둘러보다가 별과 행성 사진이 가득한 우주 백과사전을 펼치면, 금세 우주선을 탄 기분이 듭니다.\n\n책 속에는 멀리 있는 토성의 고리 이야기부터 우주비행사가 우주 정거장에서 밥을 먹는 방법까지 신기한 내용이 가득합니다. 지민이는 궁금한 단어가 나올 때마다 작은 공책에 적어 두고, 집에 돌아와 가족들에게 퀴즈를 내며 즐겁게 복습합니다.',
      questions: [
        {
          question: '지민이가 도서관에서 책을 읽을 때 하는 습관은 무엇인가요?',
          options: [
            '궁금한 단어를 작은 공책에 적어 두고 가족과 퀴즈로 복습한다.',
            '책의 마지막 쪽부터 거꾸로 읽는다.',
            '우주 책만 읽고 다른 책은 절대 보지 않는다.',
            '도서관에서 큰 소리로 노래를 부른다.',
          ],
          answerIndex: 0,
          explanation: '둘째 문단에 궁금한 단어를 공책에 적고 가족들에게 퀴즈를 내며 복습한다고 나와 있어요.',
        },
        {
          question: '지민이가 우주 백과사전을 펼쳤을 때 느낀 기분은 어떠한가요?',
          options: [
            '비가 와서 심심하고 지루했다.',
            '우주선을 타고 여행하는 것처럼 신나고 흥미로웠다.',
            '단어가 너무 어려워 책을 바로 덮었다.',
            '친구와 다투어 속상했다.',
          ],
          answerIndex: 1,
          explanation: '첫째 문단에서 책을 펼치면 금세 우주선을 탄 기분이 든다고 표현했어요.',
        },
        {
          question: '이 글의 내용과 일치하지 않는 것은 무엇인가요?',
          options: [
            '지민이는 비 오는 토요일마다 도서관에 간다.',
            '책 속에는 토성의 고리 이야기가 들어 있다.',
            '우주 정거장에서 밥을 먹는 방법도 소개되어 있다.',
            '지민이는 책을 읽은 뒤 아무에게도 내용을 말하지 않는다.',
          ],
          answerIndex: 3,
          explanation: '지민이는 집에 돌아와 가족들에게 퀴즈를 내며 내용을 나눈다고 했으므로 4번이 일치하지 않아요.',
        },
      ],
    },
  ],
  '어휘 퀴즈': [
    {
      title: '초등 핵심 어휘 다지기 (1세트)',
      passage: '문장의 흐름을 잘 읽고 빈칸이나 뜻풀이에 가장 알맞은 어휘를 골라 보세요.',
      questions: [
        {
          question: '"어떤 일을 끝까지 해내려는 굳은 마음"을 뜻하는 낱말은 무엇인가요?',
          options: ['의지', '우연', '휴식', '소문'],
          answerIndex: 0,
          explanation: '"의지"는 어떠한 목적을 이루려고 마음먹고 밀고 나가는 힘을 뜻해요.',
        },
        {
          question: '다음 문장의 빈칸에 알맞은 말은? "친구의 발표를 끝까지 (    )하며 귀 기울여 들었다."',
          options: ['방해', '경청', '포기', '지연'],
          answerIndex: 1,
          explanation: '"경청"은 다른 사람의 말을 귀 기울여 정성껏 듣는다는 뜻이에요.',
        },
        {
          question: '"서로 다른 생각이나 의견을 나누어 더 좋은 방법을 찾다"와 가장 가까운 낱말은?',
          options: ['토의', '독백', '침묵', '암기'],
          answerIndex: 0,
          explanation: '"토의"는 공동의 문제에 대해 여러 사람이 의견을 나누고 해결책을 찾는 활동이에요.',
        },
        {
          question: '"아주 작고 사소한 것까지 빠짐없이 살피는 모습"을 나타내는 말은?',
          options: ['성급하다', '세심하다', '무심하다', '거칠다'],
          answerIndex: 1,
          explanation: '"세심하다"는 작은 부분까지 꼼꼼하고 정성스럽게 살핀다는 뜻이에요.',
        },
      ],
    },
    {
      title: '표현력을 키우는 순우리말 어휘 (2세트)',
      passage: '우리말의 아름다운 낱말과 정확한 쓰임을 퀴즈로 익혀 보세요.',
      questions: [
        {
          question: '"어떤 일을 하기에 앞서 미리 마음을 단단히 먹음"을 뜻하는 말은?',
          options: ['다짐', '후회', '변명', '망설임'],
          answerIndex: 0,
          explanation: '"다짐"은 약속이나 목표를 꼭 지키겠다고 마음을 굳게 정하는 것이에요.',
        },
        {
          question: '"처음부터 끝까지 변함없이 한결같이 이어 가는 모습"을 뜻하는 말은?',
          options: ['꾸준하다', '갑작스럽다', '어색하다', '느슨하다'],
          answerIndex: 0,
          explanation: '"꾸준하다"는 쉬지 않고 끈기 있게 계속 이어 가는 태도를 말해요.',
        },
        {
          question: '"물건이나 일의 순서와 차례가 잘 맞아 깔끔함"을 뜻하는 말은?',
          options: ['가지런하다', '어수선하다', '투박하다', '희미하다'],
          answerIndex: 0,
          explanation: '"가지런하다"는 크고 작음이 고르거나 순서가 바르게 정돈된 모습이에요.',
        },
        {
          question: '다음 중 "보람"의 뜻으로 가장 알맞은 것은?',
          options: [
            '어떤 일을 하고 난 뒤에 느끼는 뿌듯하고 값진 결과나 기분',
            '약속 시간을 잊어버린 상황',
            '길을 잃고 헤매는 모습',
            '목소리가 작아 잘 들리지 않는 상태',
          ],
          answerIndex: 0,
          explanation: '노력해서 좋은 결과를 얻었을 때 느끼는 뿌듯한 가치를 "보람"이라고 해요.',
        },
      ],
    },
  ],
  '맞춤법 퀴즈': [
    {
      title: '헷갈리기 쉬운 초등 맞춤법 (1세트)',
      passage: '일기나 글쓰기에서 자주 헷갈리는 맞춤법을 정확하게 골라 보세요.',
      questions: [
        {
          question: '다음 중 맞춤법이 올바른 문장은 무엇인가요?',
          options: [
            '오늘 숙제를 금세 다 끝냈다.',
            '오늘 숙제를 금새 다 끝냈다.',
            '오늘 숙제를 금세 다 끝냇다.',
            '오늘 숙제를 금새 다 끋냈다.',
          ],
          answerIndex: 0,
          explanation: '"지금 바로"라는 뜻의 표준어는 "금새"가 아니라 "금세(금시에)"예요.',
        },
        {
          question: '다음 빈칸에 알맞은 표현은? "공연이 끝난 뒤 기분이 정말 (     )."',
          options: ['낳았다', '나았다', '낮았다', '낫았다'],
          answerIndex: 1,
          explanation: '병이나 기분이 좋아지다는 기본형 "낫다"에서 온 "나았다"가 맞아요. "낳다"는 아기나 결과를 낳을 때 써요.',
        },
        {
          question: '다음 중 바르게 쓴 표현은 무엇인가요?',
          options: ['몇일 뒤에 만나자', '며칠 뒤에 만나자', '몇 일 뒤에 만나자', '며칠뒤에 만나자'],
          answerIndex: 1,
          explanation: '날짜 수를 물을 때나 불특정한 날을 말할 때는 언제나 "며칠"로 적어요.',
        },
        {
          question: '다음 중 맞춤법이 올바른 문장은 무엇인가요?',
          options: [
            '내일은 꼭 일찍 일어날께.',
            '내일은 꼭 일찍 일어날게.',
            '내일은 꼭 일찍 일어 날께.',
            '내일은 꼭 일찍 이러날게.',
          ],
          answerIndex: 1,
          explanation: '약속을 나타내는 어미는 소리가 [께]로 나더라도 "-(으)ㄹ게"로 적는 것이 올바른 맞춤법이에요.',
        },
      ],
    },
    {
      title: '헷갈리기 쉬운 초등 맞춤법 (2세트)',
      passage: '소리는 비슷하지만 뜻과 표기가 다른 표현을 구분해 보세요.',
      questions: [
        {
          question: '다음 빈칸에 알맞은 말은? "친구와 나는 좋아하는 노래가 서로 (    )."',
          options: ['틀리다', '다르다', '틀렸다', '달랐다요'],
          answerIndex: 1,
          explanation: '취향이나 모양이 같지 않을 때는 "틀리다"가 아니라 "다르다"를 써야 해요.',
        },
        {
          question: '다음 중 올바르게 쓴 문장은 무엇인가요?',
          options: [
            '이 책은 어떻게 읽으면 돼요?',
            '이 책은 어떻게 읽으면 되요?',
            '이 책은 어떠케 읽으면 돼요?',
            '이 책은 어떻해 읽으면 되요?',
          ],
          answerIndex: 0,
          explanation: '"되어요"의 줄임말이므로 "돼요"가 맞고, "어떻게"로 표기해야 해요.',
        },
        {
          question: '다음 중 바른 표기는 무엇인가요?',
          options: ['왠지 오늘 좋은 일이 생길 것 같아.', '웬지 오늘 좋은 일이 생길 것 같아.', '왠지 오늘 조은 일이 생길 것 같아.', '웬지 오늘 좋은일이 생길것 같아.'],
          answerIndex: 0,
          explanation: '"왜인지"가 줄어든 말은 "왠지"로 적어요.',
        },
        {
          question: '"기억을 되살리다"와 관련해 바르게 쓴 문장은?',
          options: [
            '어릴 적 추억이 문득 떠올랐다.',
            '어릴 적 추억이 문득 떠울랐다.',
            '어릴 적 추억이 문득 떠올랏다.',
            '어릴 적 추억이 문뜩 떠올랐다.',
          ],
          answerIndex: 0,
          explanation: '갑자기 생각이 날 때는 "문득"과 "떠올랐다"가 올바른 맞춤법이에요.',
        },
      ],
    },
  ],
  '속담·관용 표현': [
    {
      title: '생활 속 지혜가 담긴 속담 (1세트)',
      passage: '상황에 알맞은 속담과 관용 표현의 뜻을 찾아보세요.',
      questions: [
        {
          question: '"티끌 모아 태산"의 뜻으로 가장 알맞은 것은?',
          options: [
            '아무리 작은 노력이나 물건도 꾸준히 모으면 큰 결과를 이룬다.',
            '산을 오를 때는 먼지를 조심해야 한다.',
            '큰 일부터 먼저 시작해야 한다.',
            '한 번에 많은 일을 몰아서 끝내는 것이 좋다.',
          ],
          answerIndex: 0,
          explanation: '작은 것도 계속 쌓이면 큰 산처럼 커진다는 뜻으로 꾸준함의 가치를 알려 줘요.',
        },
        {
          question: '"시작이 반이다"라는 속담이 어울리는 상황은?',
          options: [
            '어려워 보이던 독서 기록을 첫 줄부터 용기 내어 시작했을 때',
            '숙제를 반만 하고 덮어 두었을 때',
            '약속 시간에 늦었을 때',
            '친구의 물건을 빌렸을 때',
          ],
          answerIndex: 0,
          explanation: '무슨 일이든 첫걸음을 떼면 이미 절반 가까이 해낸 것과 같다는 격려의 속담이에요.',
        },
        {
          question: '관용 표현 "귀가 얇다"의 뜻으로 알맞은 것은?',
          options: [
            '남의 말을 쉽게 믿고 흔들린다.',
            '소리를 아주 멀리까지 잘 듣는다.',
            '음악을 매우 좋아한다.',
            '추위를 많이 탄다.',
          ],
          answerIndex: 0,
          explanation: '"귀가 얇다"는 스스로 판단하기보다 다른 사람의 말에 쉽게 흔들리는 성향을 뜻해요.',
        },
        {
          question: '"백지장도 맞들면 낫다"가 전하는 교훈은?',
          options: [
            '아무리 쉬운 일이라도 서로 힘을 합치면 훨씬 수월하다.',
            '종이는 혼자서 접는 것이 더 빠르다.',
            '공책은 깨끗하게 써야 한다.',
            '어려운 일은 피하는 것이 좋다.',
          ],
          answerIndex: 0,
          explanation: '가벼운 종이 한 장도 함께 들면 더 편하듯 협동의 중요성을 말해 주는 속담이에요.',
        },
      ],
    },
  ],
  '한자 학습': [
    {
      title: '기초 생활 한자 익히기 (1세트)',
      passage: '일상 속 낱말에 자주 쓰이는 기초 한자의 뜻과 음을 알아보세요.',
      questions: [
        {
          question: '한자 "學(학)"의 뜻으로 올바른 것은 무엇인가요?',
          options: ['배울 학', '놀 학', '먹을 학', '잘 학'],
          answerIndex: 0,
          explanation: '學(배울 학)은 학교(學校), 학습(學習) 등에 쓰이는 중요한 한자예요.',
        },
        {
          question: '한자 "心(심)"이 들어간 낱말의 의미와 연결이 바른 것은?',
          options: [
            '마음 심 — 결심(決心), 중심(中心)',
            '손 심 — 박수, 악수',
            '산 심 — 등산, 화산',
            '물 심 — 호수, 강수',
          ],
          answerIndex: 0,
          explanation: '心(마음 심)은 마음과 생각, 가운데를 뜻하는 여러 낱말에 쓰여요.',
        },
        {
          question: '한자 "力(력)"의 뜻과 음으로 알맞은 것은?',
          options: ['힘 력', '빛 력', '길 력', '별 력'],
          answerIndex: 0,
          explanation: '力(힘 력)은 노력(努力), 실력(實力), 체력(體力) 등에 쓰여요.',
        },
        {
          question: '"매일 새로운 것을 익히고 반복함"과 관련 있는 한자 "習(습)"의 뜻은?',
          options: ['익힐 습', '쉴 습', '적을 습', '들을 습'],
          answerIndex: 0,
          explanation: '習(익힐 습)은 연습(練習), 복습(復習), 습관(習慣)에 들어가는 한자예요.',
        },
      ],
    },
  ],
};

export interface BasicEnglishSet {
  themeTitle: string;
  words: Array<{
    word: string;
    koreanMeaning: string;
    exampleEn: string;
    exampleKo: string;
  }>;
  dialoguePrompt: string;
  writingPrompt: string;
}

export const BASIC_ENGLISH_SETS: BasicEnglishSet[] = [
  {
    themeTitle: '무대와 공연 영어 표현 (기본 학습 세트 1)',
    words: [
      { word: 'stage', koreanMeaning: '무대', exampleEn: 'I love singing on the stage.', exampleKo: '나는 무대 위에서 노래하는 것을 좋아해요.' },
      { word: 'practice', koreanMeaning: '연습, 연습하다', exampleEn: 'I practice dancing every day.', exampleKo: '나는 매일 춤을 연습해요.' },
      { word: 'spotlight', koreanMeaning: '조명, 스포트라이트', exampleEn: 'The spotlight shines brightly on the actor.', exampleKo: '조명이 배우 위를 환하게 비춰요.' },
      { word: 'applause', koreanMeaning: '박수갈채', exampleEn: 'The audience gave a big applause.', exampleKo: '관객들이 큰 박수를 보내주었어요.' },
      { word: 'confidence', koreanMeaning: '자신감', exampleEn: 'She spoke with confidence.', exampleKo: '그녀는 자신감을 가지고 말했어요.' },
    ],
    dialoguePrompt: 'A: What is your dream? / B: I want to be a musical actor!',
    writingPrompt: '오늘 연습한 내용을 영어로 1~2문장 적어 보세요. (예: I practiced singing for 20 minutes today.)',
  },
  {
    themeTitle: '즐거운 학교 생활 영어 (기본 학습 세트 2)',
    words: [
      { word: 'library', koreanMeaning: '도서관', exampleEn: 'I read an interesting book at the library.', exampleKo: '나는 도서관에서 재미있는 책을 읽어요.' },
      { word: 'notebook', koreanMeaning: '공책', exampleEn: 'Write new words in your notebook.', exampleKo: '공책에 새로운 단어를 적어 보세요.' },
      { word: 'question', koreanMeaning: '질문', exampleEn: 'Do you have any questions?', exampleKo: '궁금한 질문이 있나요?' },
      { word: 'together', koreanMeaning: '함께', exampleEn: 'Let us study together after school.', exampleKo: '방과 후에 함께 공부해요.' },
      { word: 'curious', koreanMeaning: '호기심이 많은', exampleEn: 'I am curious about space and stars.', exampleKo: '나는 우주와 별에 호기심이 많아요.' },
    ],
    dialoguePrompt: 'A: What is your favorite subject? / B: I like science and music!',
    writingPrompt: '학교에서 가장 좋아하는 시간이나 친구 이야기를 영어로 적어 보세요.',
  },
  {
    themeTitle: '매일 쓰는 생활 습관 영어 (기본 학습 세트 3)',
    words: [
      { word: 'morning', koreanMeaning: '아침', exampleEn: 'I stretch every morning.', exampleKo: '나는 매일 아침 스트레칭을 해요.' },
      { word: 'healthy', koreanMeaning: '건강한', exampleEn: 'Drinking water keeps me healthy.', exampleKo: '물을 마시면 건강을 지킬 수 있어요.' },
      { word: 'tidy', koreanMeaning: '깔끔한, 정리하다', exampleEn: 'I keep my desk tidy.', exampleKo: '나는 책상을 깔끔하게 정리해요.' },
      { word: 'promise', koreanMeaning: '약속', exampleEn: 'I kept my promise today.', exampleKo: '나는 오늘 약속을 지켰어요.' },
      { word: 'proud', koreanMeaning: '뿌듯한, 자랑스러운', exampleEn: 'I feel proud of my effort.', exampleKo: '나는 내 노력이 뿌듯해요.' },
    ],
    dialoguePrompt: 'A: Did you finish your mission today? / B: Yes, I finished all of them!',
    writingPrompt: '오늘 스스로 잘 지킨 생활 습관을 영어로 한 문장 써 보세요.',
  },
  {
    themeTitle: '자연과 여행 영어 (기본 학습 세트 4)',
    words: [
      { word: 'journey', koreanMeaning: '여행, 여정', exampleEn: 'Every small step starts a great journey.', exampleKo: '모든 작은 걸음이 멋진 여정을 시작해요.' },
      { word: 'forest', koreanMeaning: '숲', exampleEn: 'The green forest smells fresh.', exampleKo: '푸른 숲에서는 상쾌한 냄새가 나요.' },
      { word: 'weather', koreanMeaning: '날씨', exampleEn: 'The weather is sunny and warm.', exampleKo: '날씨가 맑고 따뜻해요.' },
      { word: 'adventure', koreanMeaning: '모험', exampleEn: 'Reading a book is like an adventure.', exampleKo: '책을 읽는 것은 모험과 같아요.' },
      { word: 'treasure', koreanMeaning: '보물', exampleEn: 'Good habits are a lifelong treasure.', exampleKo: '좋은 습관은 평생의 보물이에요.' },
    ],
    dialoguePrompt: 'A: Where do you want to travel? / B: I want to visit a big theater!',
    writingPrompt: '가족과 함께 가보고 싶은 장소를 영어로 소개해 보세요.',
  },
];

export interface BasicMathProblem {
  topic: string;
  title: string;
  problem: string;
  answer: string;
  hints: string[];
  solution: string;
}

export const BASIC_MATH_THINKING_BANK: BasicMathProblem[] = [
  {
    topic: '사고력 수학',
    title: '뮤지컬 연습 시간 계산하기',
    problem:
      '꿈나무는 월요일부터 금요일까지 매일 25분씩 노래 연습을 하고, 토요일에는 평소보다 15분 더 길게 연습했습니다. 6일 동안 연습한 시간은 모두 몇 분일까요?',
    answer: '165',
    hints: [
      '1단계: 먼저 월요일부터 금요일까지 5일 동안 연습한 시간을 곱셈으로 구해 보세요. (25 × 5)',
      '2단계: 토요일에 연습한 시간은 25분보다 15분 더 기니까 덧셈으로 구해요. (25 + 15)',
      '3단계: 평일 5일 연습 시간과 토요일 연습 시간을 더해 전체 분을 계산해 보세요.',
    ],
    solution: '평일 5일 연습 시간은 25 × 5 = 125분입니다. 토요일은 25 + 15 = 40분입니다. 따라서 전체 연습 시간은 125 + 40 = 165분입니다.',
  },
  {
    topic: '사고력 수학',
    title: '소원 포인트 모으기 계획',
    problem:
      '지우는 매일 미션을 완료해 45 GP씩 모으고 있습니다. 일주일(7일) 동안 하루도 빠지지 않고 모은 뒤, 주말 보너스 35 GP를 추가로 받았다면 이번 주에 모은 포인트는 총 몇 GP일까요?',
    answer: '350',
    hints: [
      '1단계: 하루에 45 GP씩 7일 동안 모은 포인트를 계산해 보세요. (45 × 7)',
      '2단계: 40 × 7 = 280, 5 × 7 = 35로 나누어 계산하면 더 쉬워요.',
      '3단계: 구한 값에 주말 보너스 35 GP를 더해 보세요.',
    ],
    solution: '7일 동안 매일 모은 포인트는 45 × 7 = 315 GP입니다. 여기에 주말 보너스 35 GP를 더하면 315 + 35 = 350 GP입니다.',
  },
  {
    topic: '수학 개념 복습',
    title: '나눗셈과 나머지 이해하기',
    problem:
      '칭찬 스티커 58장을 한 페이지에 6장씩 붙이는 스티커북에 차례대로 붙였습니다. 가득 채운 페이지는 몇 장이고, 마지막 페이지에 남는 스티커는 몇 장일까요? (가득 채운 페이지 수만 숫자로 써 보세요)',
    answer: '9',
    hints: [
      '1단계: 58을 6으로 나누었을 때 몫과 나머지를 구하는 문제예요.',
      '2단계: 6단 구구단에서 58보다 작거나 같으면서 가장 가까운 수를 찾아보세요. (6 × 9 = ?)',
      '3단계: 6 × 9 = 54이므로 9페이지를 가득 채우고 4장이 남아요.',
    ],
    solution: '58 ÷ 6 = 9 … 4입니다. 따라서 가득 채운 페이지는 9장이고, 남는 스티커는 4장입니다.',
  },
  {
    topic: '심화 응용 문제',
    title: '규칙 찾아 다음 수 맞히기',
    problem:
      '다음 수들이 일정한 규칙으로 커지고 있습니다. 빈칸에 들어갈 알맞은 수는 무엇일까요?\n3, 7, 15, 31, (   )',
    answer: '63',
    hints: [
      '1단계: 이웃한 두 수의 차이를 먼저 적어 보세요. (7-3=4, 15-7=8, 31-15=16)',
      '2단계: 늘어나는 값이 4 → 8 → 16처럼 매번 2배씩 커지고 있어요!',
      '3단계: 다음에는 16의 2배인 32가 더해져야 하므로 31 + 32를 계산해 보세요.',
    ],
    solution: '이웃한 수의 차가 4, 8, 16으로 2배씩 커지므로 다음 차는 32입니다. 따라서 31 + 32 = 63입니다. (또는 앞 수 × 2 + 1 규칙으로도 31 × 2 + 1 = 63)',
  },
  {
    topic: '유사 문제 도전',
    title: '독서 쪽수 나누어 읽기',
    problem:
      '240쪽짜리 동화책을 매일 똑같은 쪽수만큼 읽어 8일 만에 다 읽으려고 합니다. 하루에 몇 쪽씩 읽어야 할까요?',
    answer: '30',
    hints: [
      '1단계: 전체 쪽수 240쪽을 8일 동안 똑같이 나누어야 하므로 나눗셈 식을 세워요.',
      '2단계: 24 ÷ 8 = 3을 먼저 떠올려 보세요.',
      '3단계: 240 ÷ 8은 24 ÷ 8의 결과에 0을 하나 붙이면 돼요.',
    ],
    solution: '240 ÷ 8 = 30이므로 하루에 30쪽씩 읽으면 8일 만에 모두 읽을 수 있습니다.',
  },
];

export interface BasicPracticeRoutine {
  goalTitle: string;
  warmup: string;
  steps: string[];
  cooldown: string;
  safetyNotice: string;
  cheerMessage: string;
}

export function getBasicPracticeRoutine(discipline: string, minutes: number): BasicPracticeRoutine {
  const map: Record<string, Omit<BasicPracticeRoutine, 'safetyNotice' | 'cheerMessage'>> = {
    뮤지컬: {
      goalTitle: `뮤지컬 기본 자기주도 연습 루틴 (${minutes}분)`,
      warmup: '목·어깨 가볍게 돌리기 2분 + 복식호흡 5회로 몸의 긴장 풀기',
      steps: [
        '또박또박 발음 연습 (모음 아·에·이·오·우 천천히 소리 내기)',
        '대사 2~3줄을 감정과 표정을 담아 거울 보며 말해보기',
        '연습 곡 한 소절씩 박자 맞추어 부르고 동작 연결하기',
      ],
      cooldown: '미지근한 물 한 모금 마시고 오늘 가장 잘 표현한 장면 1가지 기록하기',
    },
    보컬: {
      goalTitle: `보컬 기본 자기주도 연습 루틴 (${minutes}분)`,
      warmup: '입술 떨기(립 트릴) 2분 + 편안한 음역대 허밍으로 목 풀기',
      steps: [
        '배에 힘을 주지 않고 부드럽게 숨 들이마시기·내쉬기 5회',
        '오늘 연습할 노래의 가사를 리듬에 맞추어 또박또박 읽기',
        '무리한 고음은 피하고 편안한 소리로 1절 끝까지 불러보기',
      ],
      cooldown: '목에 피로감이 있다면 즉시 휴식하고 따뜻한 물 마시기',
    },
    댄스: {
      goalTitle: `댄스 기본 자기주도 연습 루틴 (${minutes}분)`,
      warmup: '손목·발목·무릎 관절 돌리기 3분 + 가벼운 스트레칭',
      steps: [
        '음악 박자(8카운트)에 맞추어 제자리 바운스 감각 익히기',
        '헷갈리는 안무 구간만 느린 속도로 3회 반복 연습하기',
        '전체 구간을 음악에 맞춰 1~2회 즐겁게 연결해 추기',
      ],
      cooldown: '다리·허리 스트레칭 2분 + 숨 고르기',
    },
    연기: {
      goalTitle: `연기 기본 자기주도 연습 루틴 (${minutes}분)`,
      warmup: '얼굴 근육 스트레칭(크게 웃기·놀라기·입 크게 벌리기)',
      steps: [
        '대본을 읽고 인물이 어떤 마음인지 한 문장으로 정리하기',
        '말하는 속도와 크기를 다르게 하며 대사 2번 읽어보기',
        '시선 처리와 손짓을 자연스럽게 더해 한 장면 완성하기',
      ],
      cooldown: '연기하며 새로 발견한 감정 표현 메모하기',
    },
  };

  const base = map[discipline] ?? {
    goalTitle: `${discipline} 기본 자기주도 연습 루틴 (${minutes}분)`,
    warmup: '3분 동안 가벼운 준비운동과 호흡 정리로 몸과 마음 깨우기',
    steps: [
      `${discipline}의 가장 기초 동작·기본기를 천천히 정확하게 반복하기`,
      '어려웠던 한 구간만 골라 5~10분 집중 연습하기',
      '처음부터 끝까지 한 번 이어서 실천해 보며 스스로 점검하기',
    ],
    cooldown: '2분 동안 정리운동 및 연습 도구 정리하기',
  };

  return {
    ...base,
    safetyNotice:
      '이 연습 루틴은 프로그램이 기본 제공하는 자기주도 참고 가이드입니다. 전문 강사님의 지도와 아이의 몸 상태를 최우선으로 하며, 통증이나 피로가 느껴지면 즉시 쉬어 주세요.',
    cheerMessage: `오늘도 ${discipline} 연습에 도전한 모습이 정말 멋져요!`,
  };
}

export interface BasicDreamLink {
  requiredSkills: string[];
  koreanLink: string;
  englishLink: string;
  mathLink: string;
  artsLink: string;
  todayDreamMission: string;
  cheerMessage: string;
}

export function getBasicDreamGuide(dream: string): BasicDreamLink {
  const key = dream.trim();
  if (key.includes('뮤지컬') || key.includes('배우') || key.includes('가수')) {
    return {
      requiredSkills: ['표현력', '발음·독해력', '리듬감과 박자', '꾸준한 연습 습관'],
      koreanLink: '대본 속 인물의 감정과 상황을 깊이 이해하고, 또박또박 발음하는 힘은 국어 독해와 낭독에서 자라요.',
      englishLink: '세계적인 뮤지컬 넘버와 무대 용어를 이해하고 글로벌 관객과 소통하는 데 영어 표현이 큰 도움이 돼요.',
      mathLink: '노래의 박자(4/4, 3/4), 8카운트 안무 분할, 무대 동선과 시간 계산에 수학적 감각이 쓰여요.',
      artsLink: '보컬·댄스·연기를 짧더라도 매일 즐겁게 연습하고 거울 앞에서 자신감을 키워 보세요.',
      todayDreamMission: '좋아하는 이야기나 노래 한 구절을 감정 담아 3분간 또박또박 낭독해 보기',
      cheerMessage: `'${key}'의 꿈을 향해 오늘 내딛는 작은 걸음이 멋진 무대로 이어질 거예요!`,
    };
  }
  if (key.includes('과학') || key.includes('프로그래머') || key.includes('개발') || key.includes('로봇')) {
    return {
      requiredSkills: ['논리적 사고', '관찰력과 질문', '문제 해결력', '탐구 기록 습관'],
      koreanLink: '실험 결과와 나의 아이디어를 다른 사람에게 명확하게 설명하려면 국어 글쓰기와 요약 능력이 필수예요.',
      englishLink: '최신 과학 자료와 코딩 명령어의 대부분이 영어 단어와 연결되어 있어 기초 영어가 큰 무기가 돼요.',
      mathLink: '규칙을 찾고 데이터를 계산하며 알고리즘을 설계하는 모든 과정의 기초가 바로 수학이에요.',
      artsLink: '창의적인 발명과 디자인은 그림 그리기, 음악 감상 등 다양한 예술 경험에서 영감을 얻어요.',
      todayDreamMission: '일상에서 "왜 그럴까?" 궁금했던 현상 1가지를 찾아 생각 연구소에 적어 보기',
      cheerMessage: `호기심 가득한 '${key}'의 꿈, 매일 한 가지씩 질문하고 기록하며 키워 가요!`,
    };
  }
  if (key.includes('의사') || key.includes('수의사') || key.includes('선생')) {
    return {
      requiredSkills: ['공감과 소통', '정확한 이해력', '책임감', '꾸준한 탐구'],
      koreanLink: '상대방의 이야기를 잘 듣고 쉽게 설명해 주는 소통 능력은 국어 독해와 말하기에서 자라요.',
      englishLink: '다양한 전문 지식과 세계의 새로운 정보를 넓게 배우기 위해 영어 단어와 회화가 도움이 돼요.',
      mathLink: '정확한 수치 계산, 시간 관리, 논리적 판단을 위해 수학 기초 연산과 사고력이 중요해요.',
      artsLink: '마음을 편안하게 가꾸는 음악·미술·체육 활동은 따뜻한 마음을 지키는 에너지가 돼요.',
      todayDreamMission: '가족이나 친구에게 오늘 배운 내용 중 1가지를 친절하게 설명해 보기',
      cheerMessage: `다른 사람에게 도움이 되는 멋진 '${key}'의 꿈을 응원해요!`,
    };
  }

  return {
    requiredSkills: ['자기주도 실천력', '소통과 표현력', '문제 해결력', '꾸준한 도전 정신'],
    koreanLink: `'${key || '나의 꿈'}'과 관련된 책을 읽고 내 생각을 글로 정리하는 힘이 국어 학습에서 자라요.`,
    englishLink: '더 넓은 세상의 자료를 찾아보고 다양한 사람들과 인사·소개할 수 있는 기초 영어를 익혀 보세요.',
    mathLink: '목표 시간을 나누어 계획하고 규칙을 발견하는 논리력은 수학 문제 해결을 통해 탄탄해져요.',
    artsLink: '몸을 움직이고 예술을 즐기는 예체능 활동은 지치지 않고 꿈을 이어 가는 창의력과 체력을 길러 줘요.',
    todayDreamMission: `'${key || '나의 꿈'}'에 대해 궁금한 점 2가지를 적고 오늘 할 수 있는 작은 실천 1가지 해보기`,
    cheerMessage: `꿈은 언제든 더 넓어질 수 있어요. 오늘의 작은 노력이 '${key || '멋진 미래'}'를 향한 별이 됩니다!`,
  };
}

export interface BasicWritingChecklist {
  charCount: number;
  sentenceCount: number;
  paragraphCount: number;
  hasEmotionWord: boolean;
  checks: Array<{ label: string; done: boolean; tip: string }>;
}

const FEELING_WORDS = ['기뻤', '행복', '재미있', '신났', '뿌듯', '속상', '긴장', '설렜', '고마웠', '아쉬웠', '놀랐', '좋았'];

export function analyzeWritingLocally(title: string, content: string): BasicWritingChecklist {
  const trimmed = content.trim();
  const charCount = trimmed.length;
  const sentences = trimmed
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const paragraphs = trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hasEmotionWord = FEELING_WORDS.some((w) => trimmed.includes(w));

  return {
    charCount,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    hasEmotionWord,
    checks: [
      {
        label: '글 제목 정하기',
        done: title.trim().length >= 2,
        tip: title.trim().length >= 2 ? '글의 내용이 잘 드러나는 제목이 준비되었어요.' : '글 내용을 한눈에 보여주는 제목을 붙여 보세요.',
      },
      {
        label: '3문장 이상 구체적으로 쓰기',
        done: sentences.length >= 3,
        tip: sentences.length >= 3 ? `현재 ${sentences.length}개의 문장으로 이야기를 잘 풀어냈어요.` : '언제, 어디서, 무엇을 했는지 한두 문장 더 이어 적어 보세요.',
      },
      {
        label: '나의 감정이나 생각 담기',
        done: hasEmotionWord,
        tip: hasEmotionWord ? '그때 느낀 마음이나 생각이 글에 잘 담겨 있어요.' : '"기뻤다", "뿌듯했다", "긴장되었다"처럼 내 마음을 한 줄 더해 보세요.',
      },
      {
        label: '문장 끝마침표(. ! ?) 확인',
        done: /[.!?]$/.test(trimmed),
        tip: /[.!?]$/.test(trimmed) ? '문장 끝맺음이 깔끔해요.' : '마지막 문장 끝에 마침표(.)나 느낌표(!)를 붙여 확인해 보세요.',
      },
    ],
  };
}

export interface BasicRecommendedMission {
  dayOfWeek: DayOfWeek;
  title: string;
  category: MissionCategory;
  targetMinutes: number;
  targetAmount: string;
  points: number;
  required: boolean;
  method: string;
  reason: string;
}

export function getBasicWeeklyMissionTemplate(dream: string): BasicRecommendedMission[] {
  return [
    {
      dayOfWeek: 'mon',
      title: '국어 독해 지문 1세트 풀기',
      category: 'korean',
      targetMinutes: 15,
      targetAmount: '1세트',
      points: 20,
      required: true,
      method: '국어 연구소의 기본 독해 지문을 천천히 읽고 3문제를 풀어 보세요.',
      reason: '월요일 시작을 가볍고 집중도 높은 읽기 활동으로 열어요.',
    },
    {
      dayOfWeek: 'tue',
      title: '기초 연산 5문제 & 구구단 복습',
      category: 'math',
      targetMinutes: 15,
      targetAmount: '5문제',
      points: 25,
      required: true,
      method: '수학 연구소에서 연산 5문제를 풀고 틀린 문제는 다시 계산해 보세요.',
      reason: '정확한 계산 습관을 꾸준히 유지할 수 있어요.',
    },
    {
      dayOfWeek: 'wed',
      title: '영어 단어 5개 듣기 & 받아쓰기',
      category: 'english',
      targetMinutes: 15,
      targetAmount: '5단어',
      points: 20,
      required: true,
      method: '영어 연구소에서 발음 듣기를 눌러 따라 읽고 받아쓰기에 도전해요.',
      reason: '소리와 철자를 함께 익히면 기억에 오래 남아요.',
    },
    {
      dayOfWeek: 'thu',
      title: `${dream || '나의 꿈'} 관련 예체능/특기 연습`,
      category: 'arts',
      targetMinutes: 20,
      targetAmount: '1회',
      points: 30,
      required: true,
      method: '예체능 연구소에서 준비운동 후 오늘의 연습 체크리스트를 실천해요.',
      reason: '교과 공부와 꿈·예체능 활동의 균형을 맞춰 줘요.',
    },
    {
      dayOfWeek: 'fri',
      title: '이번 주 기억에 남는 일 글쓰기',
      category: 'writing',
      targetMinutes: 15,
      targetAmount: '5문장 이상',
      points: 25,
      required: true,
      method: '글쓰기 연구소에서 자유롭게 쓴 뒤 스스로 점검 체크리스트로 다듬어요.',
      reason: '한 주를 돌아보며 표현력과 사고력을 함께 길러요.',
    },
    {
      dayOfWeek: 'sat',
      title: '가족과 함께 즐거운 독서 20분',
      category: 'reading',
      targetMinutes: 20,
      targetAmount: '20분',
      points: 25,
      required: false,
      method: '관심 있는 책을 읽고 재미있었던 장면을 가족에게 소개해 주세요.',
      reason: '주말에는 부담 없이 즐기는 독서로 호기심을 넓혀요.',
    },
    {
      dayOfWeek: 'sun',
      title: '다음 주 학교 준비물 스스로 챙기기',
      category: 'habit',
      targetMinutes: 10,
      targetAmount: '1회',
      points: 15,
      required: false,
      method: '책가방과 필통을 정리하며 다음 주를 기분 좋게 준비해요.',
      reason: '일요일은 충분한 휴식과 가벼운 생활습관으로 마무리해요.',
    },
  ];
}
