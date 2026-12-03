"use client";

import {
  Controller,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

export type FormFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = {
  control: Control<TValues>;
  name: TName;
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Elemen tambahan di sebelah kanan label (mis. link "Lupa kata sandi?"). */
  labelAction?: React.ReactNode;
  className?: string;
  children: (props: {
    field: ControllerRenderProps<TValues, TName>;
    fieldState: ControllerFieldState;
    id: string;
    invalid: boolean;
  }) => React.ReactNode;
};

/**
 * Pembungkus generik react-hook-form + shadcn Field:
 * label, kontrol, deskripsi, dan pesan error dalam satu tempat.
 * Kontrol diberikan lewat render-prop agar bisa dipakai untuk input apa pun.
 */
export function FormField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({
  control,
  name,
  label,
  description,
  labelAction,
  className,
  children,
}: FormFieldProps<TValues, TName>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const id = `field-${name}`;
        const invalid = fieldState.invalid;

        return (
          <Field data-invalid={invalid} className={className}>
            {label &&
              (labelAction ? (
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor={id}>{label}</FieldLabel>
                  {labelAction}
                </div>
              ) : (
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
              ))}
            {children({ field, fieldState, id, invalid })}
            {description && !invalid && (
              <FieldDescription>{description}</FieldDescription>
            )}
            {invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
