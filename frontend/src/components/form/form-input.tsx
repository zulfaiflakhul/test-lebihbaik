"use client";

import type { FieldPath, FieldValues } from "react-hook-form";
import { FormField, type FormFieldProps } from "@/components/form/form-field";
import { PasswordInput } from "@/components/common/password-input";
import { Input } from "@/components/ui/input";

type NativeInputProps = Omit<
  React.ComponentProps<"input">,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "id" | "children"
>;

type FormInputProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
> = Omit<FormFieldProps<TValues, TName>, "children"> & NativeInputProps;

/**
 * Input teks yang terhubung ke react-hook-form.
 * Gunakan type="password" untuk otomatis memakai PasswordInput (dengan toggle).
 */
export function FormInput<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({
  control,
  name,
  label,
  description,
  labelAction,
  className,
  type = "text",
  ...inputProps
}: FormInputProps<TValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      labelAction={labelAction}
      className={className}
    >
      {({ field, id, invalid }) => {
        const shared = {
          ...inputProps,
          ...field,
          value: field.value ?? "",
          id,
          "aria-invalid": invalid,
        };

        return type === "password" ? (
          <PasswordInput {...shared} />
        ) : (
          <Input type={type} {...shared} />
        );
      }}
    </FormField>
  );
}
