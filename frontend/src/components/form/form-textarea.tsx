"use client";

import type { FieldPath, FieldValues } from "react-hook-form";
import { FormField, type FormFieldProps } from "@/components/form/form-field";
import { Textarea } from "@/components/ui/textarea";

type NativeTextareaProps = Omit<
  React.ComponentProps<"textarea">,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "id" | "children"
>;

type FormTextareaProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
> = Omit<FormFieldProps<TValues, TName>, "children"> & NativeTextareaProps;

/** Textarea yang terhubung ke react-hook-form. */
export function FormTextarea<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({
  control,
  name,
  label,
  description,
  labelAction,
  className,
  ...textareaProps
}: FormTextareaProps<TValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      labelAction={labelAction}
      className={className}
    >
      {({ field, id, invalid }) => (
        <Textarea
          {...textareaProps}
          {...field}
          value={field.value ?? ""}
          id={id}
          aria-invalid={invalid}
        />
      )}
    </FormField>
  );
}
