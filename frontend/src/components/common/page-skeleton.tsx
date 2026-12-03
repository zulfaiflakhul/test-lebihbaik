import { Skeleton } from "@/components/ui/skeleton";

/** Fallback <Suspense> untuk halaman daftar (judul + toolbar + tabel). */
export function ListPageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-9 w-full sm:w-72" />
      <Skeleton className="h-80 w-full rounded-lg" />
    </div>
  );
}
