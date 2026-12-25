/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { userEvent, within } from "storybook/test";
import ManuscriptsPage from "@/services/admin/page/manuscripts";
import { adminRoutes } from "@/lib/admin-routes";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-manuscripts",
  title: "어드민/받은 원고",
  component: ManuscriptsPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.manuscripts) },
  tags: ["!autodocs"],
} satisfies Meta<typeof ManuscriptsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "목록" };
export const Return: Story = {
  name: "고치기",
  play: async ({ canvasElement }) => {
    await userEvent.click((await within(canvasElement).findAllByRole("button", { name: "다시 보기" }))[0]);
  },
};
export const Empty: Story = { name: "빈 화면", parameters: { apiMock: { mode: "empty" } } };
export const Loading: Story = { name: "로딩", parameters: { apiMock: { mode: "loading" } } };
export const Error: Story = { name: "오류", parameters: { apiMock: { mode: "error" } } };
