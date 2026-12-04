import { fieldLabel, formatAuditValue } from "../labels";
import type { AuditLog } from "../types";

type AuditChangesProps = Pick<AuditLog, "old_values" | "new_values">;

/** Daftar perubahan per kolom: nilai lama → nilai baru (atau nilai tunggal untuk tambah/hapus). */
export function AuditChanges({ old_values, new_values }: AuditChangesProps) {
  const fields = Array.from(
    new Set([...Object.keys(old_values ?? {}), ...Object.keys(new_values ?? {})]),
  );

  if (fields.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada data perubahan.</p>;
  }

  const isUpdate = old_values !== null && new_values !== null;

  return (
    <dl className="flex flex-col divide-y rounded-lg border text-sm">
      {fields.map((field) => (
        <div key={field} className="grid gap-1 px-3 py-2 sm:grid-cols-[10rem_1fr] sm:gap-3">
          <dt className="text-muted-foreground">{fieldLabel(field)}</dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-x-2 break-words">
            {isUpdate ? (
              <>
                <span className="text-muted-foreground line-through">
                  {formatAuditValue(field, old_values[field])}
                </span>
                <span aria-hidden>→</span>
                <span className="font-medium">{formatAuditValue(field, new_values[field])}</span>
              </>
            ) : (
              <span className="font-medium">
                {formatAuditValue(field, (new_values ?? old_values)?.[field])}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
