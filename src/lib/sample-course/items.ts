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
    name: "문지안",
    title: "편집자 출신 글 코치",
    bio: "책을 만들던 때에도 가장 오래 붙들고 있던 건 언제나 한 문단이었습니다. 한 문단이 제대로 서면 나머지는 쓴 사람이 스스로 고치더라고요.\n\n그래서 긴 글을 통째로 받지 않습니다. 200자 한 장만 받아서 어디가 걸리는지 같이 봅니다. 빼는 말에는 빼는 이유를, 옮긴 말에는 옮긴 이유를 적어요. 이유를 알아야 다음 글에서 혼자 고칠 수 있으니까요.\n\n대신 써 드리지는 않습니다. 비어 있는 이야기는 비었다고 적어서 돌려드려요. 그 자리는 겪은 사람만 채울 수 있습니다.",
    image: "coach.webp",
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
    summary: "보고, 메일, 공지처럼 이번 주에 정말로 보내야 하는 글을 한 장씩 고칩니다.",
    image: "desk-morning.webp",
    description:
      "회사에서 쓰는 글을 가져오세요. 매번 다른 글이어도 되고 같은 글을 네 번 고쳐도 됩니다. 두 번째쯤 되면 자주 쓰는 군말이 눈에 들어와요.\n\n## 이런 분께 맞아요\n\n- 보고서를 냈는데 “그래서 하고 싶은 말이 뭐야?”를 들은 분\n- 메일 하나 쓰는 데 삼십 분이 걸리는 분",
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
    summary: "긴 제안서나 칼럼 한 편을 문단마다 나눠 끝까지 고칩니다.",
    image: "desk-two.webp",
    description:
      "여덟 문단이면 글 한 편입니다. 첫 번째에 글 전체의 순서를 정하고, 나머지 일곱 번은 문단을 하나씩 고쳐요. 끝나면 처음 원고와 고친 원고를 나란히 놓고 봅니다.\n\n## 이런 분께 맞아요\n\n- 제안서, 발표 원고, 사내 칼럼처럼 긴 글을 앞둔 분\n- 네 번을 마치고 한 편을 끝까지 써 보고 싶은 분",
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
    summary: "자기소개서 첫 문단, 프로필, 회사 소개처럼 나를 설명하는 짧은 글을 고칩니다.",
    image: "desk-evening.webp",
    description:
      "첫 번째에는 있었던 일만 골라 적고, 두 번째에 순서를 정하고, 세 번째에 소리 내어 읽으며 다듬습니다. 없는 경험을 만들거나 부풀리지 않아요.\n\n## 이런 분께 맞아요\n\n- 이직을 준비하며 첫 문단에서 막힌 분\n- 프로필에 적을 말이 늘 같은 분\n\n합격이나 채용을 약속하지는 않습니다.",
    sections: [],
  },
  {
    id: "first-sentence",
    title: "첫 문장 지우기",
    category: "lectures",
    teacher: "coach",
    level: "beginner",
    price: 19000,
    summary: "대부분의 글은 둘째 문장에서 시작합니다. 첫 문장을 지우고 읽어 보는 연습이에요.",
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
              "글의 마지막 문장을 복사해 맨 위에 붙여 보세요. 그 상태로 읽으면 가운데 문장 가운데 절반은 할 일이 없어집니다. 할 일이 없는 문장부터 지우면 돼요.",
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
    summary: "하며, 하고, 하여로 이어진 긴 문장을 끊는 자리를 배웁니다.",
    image: "hand-one.webp",
    description: "긴 문장이 나쁜 건 아니지만 한 문장에 할 말이 셋이면 읽는 사람은 하나만 기억합니다. 끊을 자리를 찾는 법을 봅니다.",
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
    summary: "되었습니다와 이루어졌습니다를 사람이 한 일로 바꿔 적습니다.",
    image: "hand-cut.webp",
    description: "회사 글에는 주어가 자주 사라집니다. 누가 했는지 적으면 문장이 짧아지고 책임도 또렷해져요.",
    sections: [
      {
        title: "숨은 사람 찾기",
        lessons: [
          {
            title: "되었습니다를 했습니다로",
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
            content: "진행, 실시, 검토, 수행이 나오면 동사로 풀어 봅니다. 검토를 진행했습니다는 검토했습니다, 살펴봤습니다가 됩니다.",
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
    description: "제목부터 붙들고 있으면 시간이 다 갑니다. 본문에서 제목을 꺼내는 방법을 짧게 봅니다. 무료로 볼 수 있어요.",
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
    summary: "첫 문장부터 제목까지, 짧은 강의 네 편을 한 번에 엽니다.",
    image: "hand-first.webp",
    description: "네 편을 이어 보면 한 시간 남짓입니다. 원고를 보내기 전에 먼저 보면 혼자 고칠 수 있는 말이 꽤 줄어들어요.",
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
    title: "한 번에 한 문단만 봅니다",
    text: "한 장을 제대로 고치면 다음 장은 혼자 고칠 수 있어요.",
    course: "four",
  },
];

export const notices = [
  {
    title: "보낸 글은 이렇게 다룹니다",
    pinned: true,
    content:
      "보내 주신 원고는 코치만 봅니다. 만난 날부터 90일이 지나면 글과 고친 자국을 함께 지우고, 그 전에도 **내 원고**에서 바로 지울 수 있어요.\n\n견본으로 싣고 싶은 글이 있으면 따로 여쭤보고, 허락해 주신 경우에만 이름과 회사를 바꿔 싣습니다.",
  },
  {
    title: "화상으로 만납니다",
    pinned: false,
    content:
      "고른 시간 한 시간 전에 화상 주소를 메일로 보내 드려요. 카메라는 켜지 않아도 됩니다. 고친 원고를 화면에 띄워 놓고 하나씩 이야기합니다.",
  },
];
