import { timesLabel } from "@/lib/manuscript/desk";

/** 횟수를 붉은 칸으로 센다. 쓴 횟수는 파란 펜으로 지운다. */
export function SessionCells({ count, used = 0 }: { count: number; used?: number }) {
  return (
    <span className="sessions" role="img" aria-label={used ? `${timesLabel(count)} 가운데 ${timesLabel(used)} 씀` : timesLabel(count)}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-used={i < used || undefined} />
      ))}
    </span>
  );
}
