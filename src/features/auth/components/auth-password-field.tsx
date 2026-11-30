'use client';

import { Form, Input } from 'antd';
import { Controller, useFormContext, type FieldValues, type Path } from 'react-hook-form';

type AuthPasswordFieldProps<TFieldValues extends FieldValues> = {
  name: Path<TFieldValues>;
  label: string;
  autoComplete: string;
  required?: boolean;
};

export function AuthPasswordField<TFieldValues extends FieldValues>({
  name,
  label,
  autoComplete,
  required = false,
}: AuthPasswordFieldProps<TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Form.Item
          label={label}
          htmlFor={name}
          required={required}
          validateStatus={fieldState.error ? 'error' : undefined}
          help={fieldState.error?.message}
        >
          <Input.Password
            {...field}
            id={name}
            ref={(input) => field.ref(input?.input)}
            autoComplete={autoComplete}
            aria-invalid={Boolean(fieldState.error)}
          />
        </Form.Item>
      )}
    />
  );
}
