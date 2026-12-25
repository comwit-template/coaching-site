"use client";
import { PenLine } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/lib/components/ui/button";
import type { ListFilter, ManuscriptView } from "@/lib/course";
import { AdminPage, AdminPageHeader } from "@/services/admin/_components";
import { CourseTable, CourseToolbar, FilterSelect, StatusBadge, type ListQuery } from "@/services/admin/_components/course";
export function ManuscriptsSection(props: {
  query: ListQuery<ManuscriptView>;
  filter: ListFilter;
  onFilter(filter: Partial<ListFilter>): void;
  onPage(page: number): void;
  onRefresh(): void;
  onEdit(manuscript: ManuscriptView): void;
}) {
  const columns: ColumnDef<ManuscriptView>[] = [
    {
      accessorKey: "startsLabel",
      header: "만나는 시간",
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          <p className="text-body-sm">{row.original.startsLabel}</p>
          <p className="text-caption text-muted-foreground">{row.original.minutes}분</p>
        </div>
      ),
    },
    {
      accessorKey: "writer",
      header: "보낸 사람",
      cell: ({ row }) => (
        <div className="max-w-40">
          <p className="truncate text-body-sm">{row.original.writer}</p>
          <p className="truncate text-caption text-muted-foreground">{row.original.courseTitle ?? "첫 한 문단"}</p>
        </div>
      ),
    },
    {
      accessorKey: "body",
      header: "원고",
      cell: ({ row }) => (
        <div className="min-w-48 max-w-96">
          <p className="line-clamp-2 text-body-sm">{row.original.body}</p>
          <p className="text-caption text-muted-foreground">{row.original.concernLabel}</p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => (
        <StatusBadge
          status={{ sent: "pending", returned: "done", canceled: "cancelled" }[row.original.status]}
          label={{ sent: "읽을 원고", returned: "돌려줌", canceled: "취소" }[row.original.status]}
        />
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        row.original.status === "canceled" ? null : (
          <Button size="sm" variant={row.original.status === "sent" ? "default" : "outline"} onClick={() => props.onEdit(row.original)}>
            <PenLine className="size-3.5" aria-hidden="true" />
            {row.original.status === "sent" ? "고치기" : "다시 보기"}
          </Button>
        ),
    },
  ];
  return (
    <AdminPage width="6xl">
      <AdminPageHeader title="받은 원고" />
      <CourseTable
        query={props.query}
        columns={columns}
        onPageChange={props.onPage}
        toolbar={
          <CourseToolbar search={props.filter.search} onSearch={(search) => props.onFilter({ search })} onRefresh={props.onRefresh}>
            <FilterSelect
              value={props.filter.status}
              onChange={(status) => props.onFilter({ status })}
              options={[
                { value: "sent", label: "읽을 원고" },
                { value: "returned", label: "돌려준 원고" },
                { value: "canceled", label: "취소한 원고" },
              ]}
            />
          </CourseToolbar>
        }
      />
    </AdminPage>
  );
}
