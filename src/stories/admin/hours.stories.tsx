/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import HoursPage from "@/services/admin/page/hours";
import { adminRoutes } from "@/lib/admin-routes";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-hours",
  title: "어드민/코치 시간",
  component: HoursPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.hours) },
  tags: ["!autodocs"],
} satisfies Meta<typeof HoursPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "요일과 쉬는 날" };
export const Loading: Story = { name: "로딩", parameters: { apiMock: { mode: "loading" } } };
export const Error: Story = { name: "오류", parameters: { apiMock: { mode: "error" } } };
