/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import { Suspense } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Manuscript, { ManuscriptSkeleton } from "@/services/app/page/manuscript";
import Manuscripts, { ManuscriptsSkeleton } from "@/services/app/page/manuscripts";
import { returnedManuscript, sentManuscript } from "../fixtures";

const meta = {
  id: "manuscripts",
  title: "페어카피/내 원고",
  component: Manuscripts,
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true, navigation: { pathname: "/manuscripts" } } },
  decorators: [(Story) => <div className="fc"><Suspense fallback={<ManuscriptsSkeleton />}><Story /></Suspense></div>],
  tags: ["!autodocs"],
} satisfies Meta<typeof Manuscripts>;
export default meta;
type Story = StoryObj<typeof meta>;
const one = (id: string): Partial<Story> => ({
  render: () => <Suspense fallback={<ManuscriptSkeleton />}><Manuscript /></Suspense>,
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: `/manuscripts/${id}`, segments: [["id", id]] } } },
});

export const List: Story = { name: "목록" };
export const Empty: Story = { name: "보낸 원고 없음", parameters: { apiMock: { mode: "empty" } } };
export const Returned: Story = { name: "돌아온 원고", ...one(returnedManuscript.id) };
export const Sent: Story = { name: "코치가 읽는 중", ...one(sentManuscript.id) };
export const Missing: Story = { name: "없는 원고", ...one("00000000-0000-4000-8000-000000000000") };
