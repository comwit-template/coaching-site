/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import { Suspense } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import Home from "@/services/app/page/home";
import { readProof } from "@/lib/manuscript/proof";
import { sampleStore } from "../fixtures";

const meta = {
  id: "course-home",
  title: "페어카피/홈",
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/" } },
  },
  render: () => (
    <div className="fc">
      <Suspense fallback={<div className="hero" aria-busy="true" />}>
        <Home />
      </Suspense>
    </div>
  ),
  tags: ["!autodocs"],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  name: "견본",
  parameters: { apiMock: { data: sampleStore } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hero = sampleStore.proofs.find((item) => item.place === "hero")!;
    // 칸마다 나눈 글자가 아니라 이어진 문장으로 읽힌다. 휴대폰용 원고까지 두 번 읽지 않는다.
    await expect((await canvas.findAllByText(readProof(hero.body, hero.marks).original)).length).toBe(1);
    const sample = sampleStore.proofs.find((item) => item.place === "sample")!;
    const reader = canvasElement.querySelector<HTMLElement>(".reader")!;
    await userEvent.click(within(reader).getAllByRole("button", { name: /^1\. / })[0]);
    await expect(within(reader).getAllByText(sample.marks[0].reason)[0]).toBeInTheDocument();
    await userEvent.click(within(reader).getByRole("button", { name: "고친 글만" }));
    await expect(within(reader).getByText(readProof(sample.body, sample.marks).clean)).toBeInTheDocument();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "불러오는 중",
  parameters: { apiMock: { mode: "loading" } },
};
