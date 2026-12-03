"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

type FormSwitchProps<TValues extends FieldValues, TName extends FieldPath<TValues>> = {
  control: Control<TValues>;
  name: TName;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
};

/** Switch on/off (nilai boolean) yang terhubung ke react-hook-form. */
export function FormSwitch<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
>({ control, name, label, description, disabled }: FormSwitchProps<TValues, TName>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const id = `field-${name}`;
        return (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="rounded-lg border p-3"
          >
            <FieldContent>
              <FieldLabel htmlFor={id}>{label}</FieldLabel>
              {description && <FieldDescription>{description}</FieldDescription>}
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </FieldContent>
            <Switch
              id={id}
              ref={field.ref}
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
              disabled={disabled || field.disabled}
              aria-invalid={fieldState.invalid}
            />
          </Field>
        );
      }}
    />
  );
}
