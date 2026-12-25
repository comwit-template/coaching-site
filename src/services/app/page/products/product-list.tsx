"use client";

import Link from "next/link";
import { useCatalog } from "@/services/app/state/catalog";
import { Pager } from "@/lib/components/ui/pager";
import { Photo } from "@/services/app/_components/photo";

// 읽는 상태: useCatalog products(.suspend — 필터·페이지는 모델의 productFilter/productPage).
// 카드는 평범한 <Link>. product query 의 `seed` 가 이 목록 항목으로 상세 첫 화면을 바로 그린다(state.ai.md → Detail seed).
export function ProductList() {
  const catalog = useCatalog((state) => ({
    list: state.products.suspend({
      filter: state.productFilter,
      pageable: { page: state.productPage, limit: 20 },
    }),
    actions: state.actions,
  }));
  const list = catalog.list;
  return (
    <>
      {list.isError ? (
        <p role="alert" className="mt-8 text-body text-destructive">
          {list.error}
        </p>
      ) : list.data.items.length === 0 ? (
        <p className="mt-8">지금은 묶음이 없어요.</p>
      ) : (
        <ul aria-busy={list.isFetching} className="sets">
          {list.data.items.map((product) => (
            <li key={product.id}>
              <Link href={`/products/${product.id}`}>
                <Photo image={product.thumbnail} />
                <h2>{product.title}</h2>
                <p>{product.summary}</p>
                <strong>{product.priceLabel}</strong>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={list.data.page}
        totalPages={list.data.totalPages}
        onChange={(page) => catalog.actions.setProductPage(page)}
      />
    </>
  );
}
