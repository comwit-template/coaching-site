"use client";

import { keepPreviousKey } from "@/lib/state";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCatalog } from "@/services/app/state/catalog";
import { siteText } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { sectionMarkdown } from "@/lib/markdown-content";
import { cn } from "@/lib/utils/cn";
import { useVisitorRefresh } from "@/services/app/_components/visitor-only";
import { Photo } from "@/services/app/_components/photo";
import { ProductNotFound } from "./not-found";
import { ProductActionBones, ProductSectionBones } from "./skeleton";

export { ProductDetailSkeleton } from "./skeleton";
export { ProductNotFound } from "./not-found";

/** 라우트 `products/[id]` 의 본문. course-detail 과 같은 구조: 라우트 파일은 정적, id 는 여기서 `useParams` 로 읽는다. */
export function ProductDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <ProductDetail productId={id} />;
}

// 빈 깡통. 파생 프로젝트에서 섹션 파일로 나눠 채운다(page.ai.md).
// 읽는 상태: useCatalog product(.suspend(productId)). 강의 상세(course-detail)와 같은 세 진입, 같은 `seed` 규칙:
//   - 직접 진입·새로고침·공유·봇: suspend → 같은 요청에서 SSR(SEO). 전체 필드(ProductView).
//   - 목록에서 소프트 내비: products 목록 항목(ProductSummary)이 seed 라 제목·가격·요약을 바로 그린다(`isPartial: true`).
//     상세 전용 영역(소개·파일·들어 있는 강의·구매 여부)만 뼈대이고, 전체 응답이 오면 덮는다.
//   - 목록 데이터 없는 소프트 내비(묶음 강의 → 상품 등): 라우트의 ProductDetailSkeleton 뒤 클라에서 받는다.
// `data === null` 은 없는·비공개 상품. 파일은 이름·크기만 보여 준다. 다운로드는 구매 뒤 `/account/products` 에서 한다.
export default function ProductDetail({ productId }: { productId: string | undefined }) {
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    product: state.product.suspend(productId ?? keepPreviousKey),
    actions: state.actions,
  }));
  useVisitorRefresh(() => catalog.actions.refreshProduct(), productId);
  const product = catalog.product.data;
  if (productId == null && !product && !catalog.product.isSuccess) return null;
  if (!product) return <ProductNotFound />;
  const full = catalog.product.isPartial ? null : catalog.product.data;
  const bones = !full && !catalog.product.isError;

  return (
    <main className="fc-page">
      <div className="set-head">
        <Photo image={product.thumbnail} eager />
        <div>
          <h1 className="fc-page-title">{product.title}</h1>
          <p className="work-price">
            {product.originalPriceLabel ? <s>{product.originalPriceLabel}</s> : null}
            <strong>{product.priceLabel}</strong>
            {product.discountEndsLabel ? <span>{product.discountEndsLabel}까지</span> : null}
          </p>
          <p className="mt-2 text-body-sm text-muted-foreground">
            {[
              product.courseCount > 0 ? `강의 ${product.courseCount}편` : null,
              product.fileCount > 0 ? `파일 ${product.fileCount}개` : null,
              product.downloadLimit !== null ? `내려받기 ${product.downloadLimit}회` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
      {product.summary ? (
        <p className="mt-4 text-body text-soft-foreground">{product.summary}</p>
      ) : null}

      <div className="mt-6">
        {full ? (
          full.purchase ? (
            <Button asChild>
              <Link href="/account/products">{siteText.pages["my-products"]}</Link>
            </Button>
          ) : (
            <Link href={`/checkout/product/${product.id}`} className="fc-button">
              {product.isFree ? "무료로 받기" : "신청하기"}
            </Link>
          )
        ) : bones ? (
          <ProductActionBones />
        ) : (
          <p className="flex items-center gap-2 text-body-sm text-destructive">
            상세 정보를 불러오지 못했습니다.
            <Button
              variant="link"
              size="sm"
              onClick={() => catalog.actions.refreshProduct()}
            >
              다시 시도
            </Button>
          </p>
        )}
      </div>
        </div>
      </div>

      {full ? (
        full.description ? (
          <section className="mt-10">
            <h2 className="fc-heading">소개</h2>
            <MarkdownViewer
              value={full.description}
              className={cn("mt-2", sectionMarkdown)}
            />
          </section>
        ) : null
      ) : bones ? (
        <section className="mt-10">
          <h2 className="fc-heading">소개</h2>
          <ProductSectionBones />
        </section>
      ) : null}

      {full && full.files.length > 0 ? (
        <section className="mt-10">
          <h2 className="fc-heading">포함 파일</h2>
          <ul className="mt-2 flex flex-col gap-1 text-body">
            {full.files.map((file) => (
              <li key={file.id}>
                {file.name}{" "}
                <span className="text-body-sm text-muted-foreground">
                  {file.sizeLabel}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {full && full.courses.length > 0 ? (
        <section className="mt-10">
          <h2 className="fc-heading">들어 있는 강의</h2>
          <ul className="mt-2 flex flex-col gap-1 text-body">
            {full.courses.map((course) => (
              <li key={course.id}>
                <Link href={`/courses/${course.id}`} className="fc-more">
                  {course.title}
                </Link>{" "}
                <span className="text-body-sm text-muted-foreground">
                  레슨 {course.lessonCount}개
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-8 text-body-sm">
        <Link href="/products" className="fc-more">
          {siteText.pages["products"]}
        </Link>
      </p>
    </main>
  );
}
