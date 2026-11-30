'use client';

import { Form, Input } from 'antd';
import {
  Controller,
  useFormContext,
  type FieldPathByValue,
  type FieldValues,
} from 'react-hook-form';

type TextFieldName<TFieldValues extends FieldValues> = FieldPathByValue<
  TFieldValues,
  string | undefined
>;

type FormTextFieldProps<TFieldValues extends FieldValues> = {
  name: TextFieldName<TFieldValues>;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
};

export function FormTextField<TFieldValues extends FieldValues>({
  name,
  label,
  placeholder,
  autoComplete,
  required = false,
}: FormTextFieldProps<TFieldValues>) {
  const { control } = useFormContext<TFieldValues>();

  return (
    <Controller<TFieldValues, TextFieldName<TFieldValues>>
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
          <Input
            {...field}
            id={name}
            ref={(input) => field.ref(input?.input)}
            placeholder={placeholder}
            autoComplete={autoComplete}
            aria-invalid={Boolean(fieldState.error)}
          />
        </Form.Item>
      )}
    />
  );
}
