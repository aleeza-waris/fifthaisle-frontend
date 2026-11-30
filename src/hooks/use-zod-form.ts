'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type DefaultValues } from 'react-hook-form';
import type { z } from 'zod';

export function useZodForm<TSchema extends z.ZodType>(
  schema: TSchema,
  defaultValues?: DefaultValues<z.input<TSchema>>
) {
  return useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur',
  });
}
