"use client";

import Link from "next/link";
import type { BannerView } from "@/lib/course";

/** 책상 사진 한 장과 문장. 관리자 「배너」의 첫 줄이 여기에 나온다. */
export function DeskSection({ banner }: { banner: BannerView }) {
  const narrow = banner.mobileImage ?? banner.image;
  const picture = (
    <picture>
      <source media="(max-width: 699px)" srcSet={narrow.url} width={narrow.width} height={narrow.height} />
      <img src={banner.image.url} width={banner.image.width} height={banner.image.height} alt="" loading="lazy" decoding="async" />
    </picture>
  );
  return (
    <section className="desk fc-wrap" style={{ "--desk": banner.color || undefined } as React.CSSProperties}>
      {picture}
      {banner.headline ? (
        <div>
          <h2 className="fc-title">{banner.headline}</h2>
          {banner.text ? <p>{banner.text}</p> : null}
          {banner.linkUrl ? (
            <Link href={banner.linkUrl} className="fc-more">
              자세히 보기
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
