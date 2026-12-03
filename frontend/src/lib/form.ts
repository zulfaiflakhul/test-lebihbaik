import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { isApiError } from "@/lib/api";

/**
 * Pasang error validasi 422 dari backend ke field react-hook-form.
 * Mengembalikan true bila ada error field yang berhasil dipasang,
 * sehingga pemanggil bisa memutuskan apakah perlu toast tambahan.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!isApiError(error) || !error.isValidation || !error.errors) {
    return false;
  }

  const entries = Object.entries(error.errors);
  entries.forEach(([field, messages], index) => {
    setError(
      field as Path<T>,
      { type: "server", message: messages[0] },
      { shouldFocus: index === 0 },
    );
  });

  return entries.length > 0;
}
