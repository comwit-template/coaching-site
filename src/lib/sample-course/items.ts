/**
 * 견본 코칭의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 고친 글 견본과 첫 화면의 원고, 코치가 비는 시간은 `proofs.ts` 에 있다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
export type SampleLesson = {
  title: string;
  minutes: number;
  /** 유튜브 주소나 영상 파일의 https 주소. 비우면 글만 나온다. */
  video?: string;
  /** 신청하지 않아도 볼 수 있는 레슨. 영상이 있어야 상세 화면에서 열린다. */
  preview?: boolean;
  content: string;
};
export type SampleCourse = {
  id: string;
  title: string;
  category: string;
  teacher: string;
  /** 코칭 횟수와 한 번에 걸리는 시간. 짧은 강의는 비운다. */
  sessions?: number;
  sessionMinutes?: number;
  level: "beginner" | "intermediate" | "advanced";
  price: number;
  /** 할인가. 0 이면 무료다. */
  sale?: number;
  summary: string;
  image: string;
  description: string;
  sections: { title: string; lessons: SampleLesson[] }[];
};

/** 견본 사진의 크기. 여기 없는 파일은 책상 사진(1500×1000)으로 본다. */
export const pictureSizes: Record<string, [width: number, height: number]> = {
  "coach.webp": [1200, 1500],
  "desk-evening-m.webp": [1200, 1500],
  "hand-first.webp": [1200, 1200],
  "hand-cut.webp": [1200, 1200],
  "hand-one.webp": [1200, 1200],
  "hand-title.webp": [1200, 1200],
};

export const categories = [
  { id: "coaching", name: "코칭" },
  { id: "lectures", name: "짧은 강의" },
];

export const teachers = [
  {
    id: "coach",
    name: "페어카피",
    title: "업무 글쓰기 코치",
    bio: "보고서라면 결정할 사항을, 메일이라면 상대에게 부탁할 일을 먼저 찾습니다. 그 내용이 잘 보이도록 문장 순서를 함께 바꿉니다.\n\n한 번에 200자 이내의 한 문단을 읽습니다. 뜻이 겹치는 표현은 줄이고, 설명이 더 필요한 곳에는 질문을 남깁니다.\n\n고친 문장과 원문을 비교해 보세요. 어떤 표현을 남길지는 글을 쓴 분이 정합니다.",
    image: "",
  },
];

export const courses: SampleCourse[] = [
  {
    id: "four",
    title: "네 번 고치기",
    category: "coaching",
    teacher: "coach",
    sessions: 4,
    sessionMinutes: 40,
    level: "beginner",
    price: 220000,
    summary: "보고서, 메일, 공지에서 한 문단씩 골라 핵심부터 씁니다.",
    image: "desk-morning.webp",
    description:
      "매번 다른 글을 가져와도, 같은 문단을 네 번 고쳐도 좋습니다. 보고서에서는 결론을, 메일에서는 요청과 기한을 앞에 놓고 불필요한 설명을 덜어 냅니다.\n\n## 이런 분께 맞아요\n\n- 보고서를 냈는데 “그래서 하고 싶은 말이 뭐야?”를 들은 분\n- 메일 하나 쓰는 데 삼십 분이 걸리는 분",
    sections: [],
  },
  {
    id: "eight",
    title: "여덟 번 고치기",
    category: "coaching",
    teacher: "coach",
    sessions: 8,
    sessionMinutes: 40,
    level: "intermediate",
    price: 400000,
    summary: "제안서나 칼럼 한 편의 구성을 잡고 문단별로 다듬습니다.",
    image: "desk-two.webp",
    description:
      "첫 시간에는 글 전체의 순서를 정합니다. 이후 일곱 번은 한 번에 한 문단씩 고칩니다. 마지막에는 초고와 수정본을 비교합니다.\n\n## 이런 분께 맞아요\n\n- 제안서, 발표 원고, 사내 칼럼처럼 긴 글을 앞둔 분\n- 네 번을 마치고 한 편을 끝까지 써 보고 싶은 분",
    sections: [],
  },
  {
    id: "about-me",
    title: "소개 글 세 번",
    category: "coaching",
    teacher: "coach",
    sessions: 3,
    sessionMinutes: 30,
    level: "beginner",
    price: 150000,
    summary: "자기소개서, 프로필, 회사 소개에 쓸 구체적인 경험을 고르고 다듬습니다.",
    image: "desk-evening.webp",
    description:
      "첫 번째에는 있었던 일만 골라 적고, 두 번째에 순서를 정하고, 세 번째에 소리 내어 읽으며 다듬습니다. 경험을 꾸미거나 부풀리지 않습니다.\n\n## 이런 분께 맞아요\n\n- 이직을 준비하며 첫 문단에서 막힌 분\n- 프로필에 적을 말이 늘 같은 분\n\n합격이나 채용을 약속하지는 않습니다.",
    sections: [],
  },
  {
    id: "first-sentence",
    title: "첫 문장 지우기",
    category: "lectures",
    teacher: "coach",
    level: "beginner",
    price: 19000,
    summary: "메일의 첫 문장을 가려 보고 어떤 인사말과 배경 설명을 남길지 판단합니다.",
    image: "hand-first.webp",
    description:
      "인사, 배경, 다름이 아니라. 첫머리에 자주 오는 말을 하나씩 지워 보면서 글이 정말 시작하는 곳을 찾습니다.",
    sections: [
      {
        title: "지워 보기",
        lessons: [
          {
            title: "둘째 문장부터 읽기",
            minutes: 6,
            content:
              "최근에 보낸 메일 세 통을 열고 첫 문장을 손으로 가려 보세요. 가려도 뜻이 통하면 그 문장은 없어도 됩니다.\n\n> 금일 회의 내용을 공유드리고자 메일 드립니다. 출시를 4월로 미룹니다.\n\n받는 사람은 둘째 문장만 있으면 됩니다.",
          },
          {
            title: "지우면 안 되는 첫 문장",
            minutes: 5,
            content:
              "처음 연락하는 사람에게는 내가 누구인지가 첫 문장입니다. 읽는 사람이 모르는 것을 알려 주는 문장은 남겨 두세요. 모두 아는 이야기만 지웁니다.",
          },
        ],
      },
      {
        title: "다시 시작하기",
        lessons: [
          {
            title: "결론을 위로 올리기",
            minutes: 8,
            content:
              "글의 마지막 문장을 복사해 맨 위에 붙여 보세요. 결론과 같은 내용을 반복하는 문장은 지우고, 결론을 뒷받침하는 근거는 남깁니다.",
          },
        ],
      },
    ],
  },
  {
    id: "one-thing",
    title: "한 문장에 하나만",
    category: "lectures",
    teacher: "coach",
    level: "beginner",
    price: 19000,
    summary: "‘하며’, ‘하고’, ‘하여’로 이어진 문장을 어디서 나눌지 배웁니다.",
    image: "hand-one.webp",
    description: "보고와 요청이 한 문장에 섞여 있다면 각각 한 문장으로 나눕니다. 두 문장 중 무엇을 먼저 읽어야 할지 정합니다.",
    sections: [
      {
        title: "끊기",
        lessons: [
          {
            title: "이어 붙인 자리 찾기",
            minutes: 7,
            content:
              "하며, 하고, 하여, 인데에 동그라미를 쳐 보세요. 동그라미가 둘을 넘으면 그 가운데 하나는 마침표로 바꿀 수 있습니다.",
          },
          {
            title: "끊고 나서 순서 바꾸기",
            minutes: 8,
            content:
              "끊은 문장을 한 줄에 하나씩 적고 번호를 매깁니다. 읽는 사람이 먼저 알아야 하는 것부터 다시 늘어놓아 보세요.",
          },
        ],
      },
    ],
  },
  {
    id: "who-did-it",
    title: "누가 했는지 적기",
    category: "lectures",
    teacher: "coach",
    level: "intermediate",
    price: 24000,
    summary: "‘일정이 바뀌었습니다’를 ‘저희 팀이 일정을 바꿨습니다’로 고쳐 봅니다.",
    image: "hand-cut.webp",
    description: "회사 글에는 주어가 자주 사라집니다. 누가 했는지 적으면 문장이 짧아지고 책임도 또렷해져요.",
    sections: [
      {
        title: "숨은 사람 찾기",
        lessons: [
          {
            title: "‘되었습니다’를 ‘했습니다’로",
            minutes: 9,
            content:
              "> 일정이 변경되었습니다.\n\n누가 바꿨나요? 우리 팀이면 “저희가 일정을 바꿨습니다”라고 적습니다. 말하기 껄끄럽다면 그 이유도 함께 적는 편이 낫습니다.",
          },
          {
            title: "누가 했는지 몰라도 되는 문장",
            minutes: 6,
            content: "“엘리베이터가 멈췄습니다”에는 사람이 없어도 됩니다. 읽는 사람이 누구냐고 되물을 문장만 고치세요.",
          },
          {
            title: "명사로 끝나는 말 풀기",
            minutes: 8,
            content: "‘검토를 진행했습니다’ 대신 ‘검토했습니다’나 ‘살펴봤습니다’라고 씁니다.",
          },
        ],
      },
    ],
  },
  {
    id: "title-last",
    title: "제목은 마지막에",
    category: "lectures",
    teacher: "coach",
    level: "beginner",
    price: 0,
    summary: "글을 다 쓴 다음 제목을 짓는 순서와, 메일 제목 한 줄을 고치는 법입니다.",
    image: "hand-title.webp",
    description: "본문에서 요청할 일과 기한을 찾아 제목 한 줄로 정리합니다. 무료 강의입니다.",
    sections: [
      {
        title: "제목 꺼내기",
        lessons: [
          {
            title: "본문에서 낱말 셋 고르기",
            minutes: 5,
            content: "다 쓴 글에서 빠지면 안 되는 낱말 셋에 줄을 긋습니다. 그 셋을 이으면 제목의 첫 모양이 나와요.",
          },
          {
            title: "메일 제목에 할 일 적기",
            minutes: 5,
            content:
              "> 자료 관련 문의드립니다\n\n> 작년 매출 자료, 금요일까지 부탁드려요\n\n둘째 제목은 열지 않아도 무엇을 해야 하는지 압니다.",
          },
        ],
      },
    ],
  },
];

/** 강의를 묶어 파는 상품. 파일을 파는 상품은 연결한 뒤 관리자에서 올린다. */
export const bundles = [
  {
    id: "all-lectures",
    title: "짧은 강의 모두",
    category: "lectures",
    price: 62000,
    sale: 49000 as number | undefined,
    summary: "첫 문장, 문장 나누기, 주어, 제목을 다루는 강의 4편입니다.",
    image: "hand-first.webp",
    description: "유료 강의 3편과 무료 강의 ‘제목은 마지막에’를 묶었습니다. 메일과 공지 예문으로 연습합니다.",
    courses: ["first-sentence", "one-thing", "who-did-it", "title-last"],
  },
];

/** 홈의 책상 사진과 문장. `mobileImage` 는 휴대폰에서 쓰는 세로 사진이다. */
export const banners: {
  image: string;
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  course?: string;
}[] = [
  {
    image: "desk-evening.webp",
    mobileImage: "desk-evening-m.webp",
    color: "#dfe0dc",
    title: "업무 글을 고치는 네 번의 코칭",
    text: "메일부터 보고서까지, 매번 다른 글을 가져와도 좋습니다.",
    course: "four",
  },
];

export const notices = [
  {
    title: "보낸 글은 이렇게 다룹니다",
    pinned: true,
    content:
      "보내 주신 원고는 코치만 봅니다. 코칭일로부터 90일 후 원고와 교정 기록을 지웁니다. 그 전에도 **내 원고**에서 돌려받은 원고를 삭제할 수 있습니다.\n\n교정 사례로 소개할 때는 먼저 동의를 받고 이름과 회사명을 바꿉니다.",
  },
  {
    title: "화상으로 만납니다",
    pinned: false,
    content:
      "코칭 시작 1시간 전에 화상 회의 링크를 이메일로 보냅니다. 카메라는 켜지 않아도 됩니다. 고친 원고를 화면에 띄워 놓고 하나씩 이야기합니다.",
  },
];
