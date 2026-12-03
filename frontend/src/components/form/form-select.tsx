"use client";

import type { FieldPath, FieldValues } from "react-hook-form";
import { FormField, type FormFieldProps } from "@/components/form/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Option } from "@/types/api";

type FormSelectProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
> = Omit<FormFieldProps<TValues, TName>, "children"> & {
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  /** Tambahkan opsi kosong (nilai "") di paling atas, mis. "Tanpa divisi". */
  emptyOption?: string;
};

/** Select yang terhubung ke react-hook-form. Nilai field berupa string ("" = kosong). */
export function FormSelect<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({
  options,
  placeholder = "Pilih...",
  disabled,
  emptyOption,
  ...fieldProps
}: FormSelectProps<TValues, TName>) {
  const EMPTY = "__empty__";
  const items = emptyOption ? [{ value: EMPTY, label: emptyOption }, ...options] : options;

  return (
    <FormField {...fieldProps}>
      {({ field, id, invalid }) => {
        const current = field.value ? String(field.value) : emptyOption ? EMPTY : null;

        return (
          <Select
            items={items}
            value={current}
            onValueChange={(value) => field.onChange(!value || value === EMPTY ? "" : value)}
            disabled={disabled || field.disabled}
            name={field.name}
          >
            <SelectTrigger
              id={id}
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={invalid}
              className="w-full"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {items.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }}
    </FormField>
  );
}
