import type { ImageAsset } from "@/lib/image";
import { cn } from "@/lib/utils/cn";

/** 정한 비율의 사진 칸. 사진이 늦게 와도 자리가 밀리지 않는다. */
export function Photo({
  image,
  alt = "",
  className,
  eager = false,
}: {
  image: Pick<ImageAsset, "url" | "width" | "height"> | null | undefined;
  alt?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <span className={cn("photo", className)} aria-hidden={image ? undefined : true}>
      {image ? (
        <img
          src={image.url}
          width={image.width}
          height={image.height}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      ) : null}
    </span>
  );
}
