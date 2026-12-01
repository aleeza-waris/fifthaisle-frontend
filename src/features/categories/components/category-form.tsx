
'use client';

import { useEffect } from 'react';
import { Button, Form, Input, InputNumber, Select } from 'antd';
import { Controller, FormProvider } from 'react-hook-form';

import { AppModal } from '@/components/ui/app-modal';
import { FormTextField } from '@/components/ui/form-text-field';
import { useZodForm } from '@/hooks/use-zod-form';
import {
  categoryFormSchema,
  type CategoryFormValues,
} from '../schemas/category.schema';
import type { Category } from '../types/category';

type CategoryFormProps = {
  open: boolean;
  category: Category | null;
  parentOptions: Array<{ label: string; value: string }>;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (values: CategoryFormValues) => void;
};

export function CategoryForm({
  open,
  category,
  parentOptions,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: CategoryFormProps) {
  const form = useZodForm(categoryFormSchema, {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    parentId: category?.parentId ?? null,
    seoTitle: category?.seoTitle ?? '',
    metaDescription: category?.metaDescription ?? '',
    sortOrder: category?.sortOrder,
  });

  const { reset } = form;

  useEffect(() => {
    if (!open) return;

    reset({
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      parentId: category?.parentId ?? null,
      seoTitle: category?.seoTitle ?? '',
      metaDescription: category?.metaDescription ?? '',
      sortOrder: category?.sortOrder,
    });
  }, [
    open,
    category?.id,
    category?.name,
    category?.slug,
    category?.parentId,
    category?.seoTitle,
    category?.metaDescription,
    category?.sortOrder,
    reset,
  ]);

  return (
    <AppModal
      open={open}
      title={category ? 'Edit category' : 'Create category'}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
    >
      {serverError && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {serverError}
        </p>
      )}

      <FormProvider {...form}>
        <Form
          layout="vertical"
          onFinish={form.handleSubmit(onSubmit)}
          requiredMark={false}
        >
          <FormTextField<CategoryFormValues>
            name="name"
            label="Name"
            placeholder="Category name"
            required
          />

          <FormTextField<CategoryFormValues>
            name="slug"
            label="Slug"
            placeholder="Generated from name when left empty"
          />

          <Controller
            control={form.control}
            name="parentId"
            render={({ field, fieldState }) => (
              <Form.Item
                label="Parent category"
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Select
                  allowClear
                  value={field.value ?? undefined}
                  options={parentOptions}
                  placeholder="Top level"
                  onChange={(value) => field.onChange(value ?? null)}
                />
              </Form.Item>
            )}
          />

          <FormTextField<CategoryFormValues>
            name="seoTitle"
            label="SEO title"
            placeholder="Optional SEO title"
          />

          <Controller
            control={form.control}
            name="metaDescription"
            render={({ field, fieldState }) => (
              <Form.Item
                label="Meta description"
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.TextArea
                  {...field}
                  value={field.value ?? ''}
                  rows={3}
                  maxLength={160}
                  placeholder="Optional SEO description"
                />
              </Form.Item>
            )}
          />

          <Controller
            control={form.control}
            name="sortOrder"
            render={({ field, fieldState }) => (
              <Form.Item
                label="Sort order"
                validateStatus={fieldState.error ? 'error' : undefined}
                help={
                  fieldState.error?.message ||
                  'Leave blank to use the next sibling position.'
                }
              >
                <InputNumber
                  {...field}
                  min={0}
                  precision={0}
                  className="w-full"
                  value={
                    field.value === '' || field.value === undefined
                      ? undefined
                      : Number(field.value)
                  }
                  onChange={(value) => field.onChange(value ?? '')}
                  placeholder="Automatic"
                />
              </Form.Item>
            )}
          />

          <div className="flex justify-end gap-3">
            <Button onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {category ? 'Save changes' : 'Create category'}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </AppModal>
  );
}
