"use client";

import { useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";
import { FormField, type FormFieldProps } from "@/components/form/form-field";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import type { Option } from "@/types/api";

export type ComboboxOption = Option & { description?: string };

type FormComboboxProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
> = Omit<FormFieldProps<TValues, TName>, "children"> & {
  options: ComboboxOption[];
  onSearch: (term: string) => void;
  onSelect?: (value: string) => void;
  loading?: boolean;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
};

export function FormCombobox<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({
  options,
  onSearch,
  onSelect,
  loading = false,
  placeholder = "Cari...",
  emptyText = "Tidak ada hasil.",
  disabled,
  ...fieldProps
}: FormComboboxProps<TValues, TName>) {
  const [picked, setPicked] = useState<ComboboxOption | null>(null);

  return (
    <FormField {...fieldProps}>
      {({ field, id, invalid }) => {
        const selected = field.value
          ? (options.find((option) => option.value === field.value) ??
            (picked?.value === field.value ? picked : null))
          : null;

        return (
          <Combobox<ComboboxOption>
            items={options}
            filter={null}
            value={selected}
            onValueChange={(option) => {
              setPicked(option);
              field.onChange(option?.value ?? "");
              if (option) onSelect?.(option.value);
            }}
            onInputValueChange={(term, details) => {
              if (details.reason === "input-change") onSearch(term);
            }}
            onOpenChange={(open) => {
              if (!open) onSearch("");
            }}
            itemToStringLabel={(option) => option.label}
            isItemEqualToValue={(item, value) => item.value === value.value}
            disabled={disabled || field.disabled}
          >
            <ComboboxInput
              id={id}
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={invalid}
              placeholder={placeholder}
              autoComplete="off"
            />
            <ComboboxContent>
              <ComboboxEmpty>{loading ? "Memuat..." : emptyText}</ComboboxEmpty>
              <ComboboxList>
                {(option: ComboboxOption) => (
                  <ComboboxItem key={option.value} value={option}>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">{option.label}</span>
                      {option.description && (
                        <span className="truncate text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      )}
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        );
      }}
    </FormField>
  );
}
