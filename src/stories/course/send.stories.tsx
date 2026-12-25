/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import Send from "@/services/app/page/send";
import { allowance, sampleStore } from "../fixtures";

const meta = {
  id: "send",
  title: "페어카피/한 문단 보내기",
  component: Send,
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true, navigation: { pathname: "/send" } } },
  decorators: [(Story) => <div className="fc"><Story /></div>],
  beforeEach: () => localStorage.removeItem("fair-copy:draft"),
  tags: ["!autodocs"],
} satisfies Meta<typeof Send>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "쓰기 전" };
export const Filled: Story = {
  name: "모두 고른 모습",
  parameters: { apiMock: { data: { proofs: sampleStore.proofs } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole("textbox", { name: "원고" }), "이번 분기 제안서 첫 문단을 줄이고 싶습니다.");
    await userEvent.click(canvas.getByRole("button", { name: /^길다/ }));
    await userEvent.click((await canvas.findAllByRole("button", { name: /^\d\d:00$/ }))[0]);
    await userEvent.click(canvas.getByRole("checkbox"));
    await expect(canvas.getByRole("button", { name: "코치에게 보내기" })).toBeEnabled();
  },
};
export const NoSessions: Story = {
  name: "남은 횟수 없음",
  parameters: { apiMock: { data: { allowance: { ...allowance, source: "none", left: 0 } } } },
};
export const Loading: Story = { name: "불러오는 중", parameters: { apiMock: { mode: "loading" } } };
