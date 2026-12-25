/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Learn from "@/services/app/page/learn";
import { course, player } from "../fixtures";

const text = player.sections[1].lessons[0];
const meta = {
  id: "learn",
  title: "페어카피/짧은 강의",
  component: Learn,
  args: { courseId: course.id, lessonId: text.id },
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: `/learn/${course.id}/${text.id}` } },
    // 외부 영상을 부르지 않게 영상이 없는 레슨으로 본다.
    apiMock: {
      data: {
        player: {
          ...player,
          sections: player.sections.map((section) => ({
            ...section,
            lessons: section.lessons.map((lesson) => ({ ...lesson, video: null, hasVideo: false })),
          })),
        },
      },
    },
  },
  decorators: [(Story) => <div className="fc"><Story /></div>],
  tags: ["!autodocs"],
} satisfies Meta<typeof Learn>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "영상 없는 레슨" };
export const NotEnrolled: Story = {
  name: "신청하지 않은 강의",
  args: { courseId: "00000000-0000-4000-8000-000000000000", lessonId: undefined },
};
export const Loading: Story = { name: "불러오는 중", parameters: { apiMock: { mode: "loading" } } };
