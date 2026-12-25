/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { userEvent, within } from "storybook/test";
import ProofsPage from "@/services/admin/page/proofs";
import { adminRoutes } from "@/lib/admin-routes";
import { adminPageDecorators, adminPageParameters } from "./preview";
import { sampleStore } from "../fixtures";

const meta = {
  id: "admin-proofs",
  title: "어드민/첫 화면과 견본",
  component: ProofsPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.proofs) },
  tags: ["!autodocs"],
} satisfies Meta<typeof ProofsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "목록" };
export const Sample: Story = { name: "견본 플랫폼의 원고", parameters: { apiMock: { data: sampleStore } } };
export const Edit: Story = {
  name: "고치기",
  parameters: { apiMock: { data: sampleStore } },
  play: async ({ canvasElement }) => {
    await userEvent.click((await within(canvasElement).findAllByRole("button", { name: "수정" }))[0]);
  },
};
export const Empty: Story = { name: "빈 화면", parameters: { apiMock: { mode: "empty" } } };
export const Loading: Story = { name: "로딩", parameters: { apiMock: { mode: "loading" } } };
export const Error: Story = { name: "오류", parameters: { apiMock: { mode: "error" } } };
