import type { Preview } from "@storybook/nextjs-vite";
import { OverlayProvider } from "overlay-kit";
import { Toaster } from "../src/lib/components/ui/toast";
import { PreviewState } from "../src/stories/mocks/preview-state";
import { resetApiMocks } from "../src/stories/mocks/runtime";
import { resetAuthMocks } from "../src/stories/mocks/auth-client";
import { resetPaymentMocks } from "../src/stories/mocks/payment-sdk";
import "@fontsource/im-fell-dw-pica/latin-400.css";
import "@fontsource/nanum-pen-script/400.css";
import "../src/app/globals.css";
import "./preview.css";
const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: "todo" },
    docs: { story: { inline: false } },
    options: {
      storySort: {
        order: [
          "페어카피",
          "어드민",
          [
            "받은 원고",
            "코치 시간",
            "첫 화면과 견본",
            "대시보드",
            "강의",
            "강의 편집",
            "디지털 상품",
            "상품 편집",
            "수강생",
            "리드",
            "주문",
            "결제",
            "환불 신청",
            "쿠폰",
            "수강평",
            "Q&A",
            "공지",
            "배너",
            "연결 설정",
            "내 계정",
            "로그인",
          ],
          "*",
        ],
      },
    },
  },
  beforeEach: ({ parameters }) => {
    resetApiMocks(parameters.apiMock);
    resetAuthMocks();
    resetPaymentMocks();
  },
  decorators: [
    (Story, context) => (
      <PreviewState key={context.id}>
        <OverlayProvider>
          <div className="min-h-dvh bg-background text-foreground">
            <Story />
            <Toaster />
          </div>
        </OverlayProvider>
      </PreviewState>
    ),
  ],
  tags: ["autodocs"],
};
export default preview;
