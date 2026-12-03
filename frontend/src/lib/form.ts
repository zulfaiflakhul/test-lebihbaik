import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { getErrorMessage, isApiError } from "@/lib/api";

/**
 * Pasang error validasi 422 dari backend ke field react-hook-form.
 * Mengembalikan true bila ada error field yang berhasil dipasang,
 * sehingga pemanggil bisa memutuskan apakah perlu toast tambahan.
 *
 * `knownFields` (opsional) membatasi field yang dipasang; error untuk field
 * yang tidak ada di form tetap ditampilkan lewat toast.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields?: readonly string[],
): boolean {
  if (!isApiError(error) || !error.isValidation || !error.errors) {
    return false;
  }

  const entries = Object.entries(error.errors).filter(
    ([field]) => !knownFields || knownFields.includes(field),
  );
  entries.forEach(([field, messages], index) => {
    setError(
      field as Path<T>,
      { type: "server", message: messages[0] },
      { shouldFocus: index === 0 },
    );
  });

  return entries.length > 0;
}

/**
 * Penanganan error standar untuk submit form:
 * error validasi → di bawah field; selain itu → toast.
 */
export function handleFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields?: readonly string[],
) {
  if (applyServerErrors(error, setError, knownFields)) return;
  toast.error(getErrorMessage(error));
}
