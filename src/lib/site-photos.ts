/**
 * 과정이나 코치에 딸리지 않은 사진. 관리자가 아니라 파일로 바꾼다: 같은 이름과 비율로 `public/sample/` 에 덮어쓴다.
 * 과정 사진, 코치 사진, 홈의 책상 사진은 관리자에서 고친다.
 */
export const sitePhotos = {
  /** 4:5. 코치 화면. */
  coachReading: { url: "/sample/coach-reading.webp", width: 1200, height: 1500 },
  coachTalk: { url: "/sample/coach-talk.webp", width: 1200, height: 1500 },
} as const;
