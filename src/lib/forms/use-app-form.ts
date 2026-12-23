'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import type { z } from 'zod';

/**
 * Shared resolver factory for Zod schemas. Forms use `z.input` for field values
 * and receive the parsed `z.output` in `onSubmit`.
 */
export function createFormResolver<
  TSchema extends z.ZodType,
  TFieldValues extends FieldValues = z.input<TSchema> extends FieldValues
    ? z.input<TSchema>
    : FieldValues,
>(schema: TSchema): Resolver<TFieldValues, unknown, z.output<TSchema>> {
  return zodResolver(schema as never) as unknown as Resolver<
    TFieldValues,
    unknown,
    z.output<TSchema>
  >;
}

export type AppFormProps<
  TFieldValues extends FieldValues = FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
> = UseFormProps<TFieldValues, TContext, TTransformedValues>;

/**
 * Application-wide React Hook Form defaults: validate after first blur/touch,
 * then re-validate on change, and focus the first invalid field on submit.
 * Pass a resolver created with `createFormResolver(schema)`.
 */
export function useAppForm<
  TFieldValues extends FieldValues = FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>(
  props: AppFormProps<TFieldValues, TContext, TTransformedValues> = {},
): UseFormReturn<TFieldValues, TContext, TTransformedValues> {
  const { defaultValues, ...rest } = props;
  return useForm<TFieldValues, TContext, TTransformedValues>({
    mode: 'onTouched',
    reValidateMode: 'onChange',
    criteriaMode: 'firstError',
    shouldFocusError: true,
    shouldUnregister: false,
    ...rest,
    defaultValues: defaultValues as DefaultValues<TFieldValues>,
  });
}
