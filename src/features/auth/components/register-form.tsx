'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, LoaderCircle, ShoppingBag, Store } from 'lucide-react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/shared/form-alert';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { authClient } from '@/lib/auth/auth-client';
import { getPostLoginRedirectPath } from '@/lib/auth/redirects';
import { clearToken } from '@/lib/auth/token-store';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import type { RegistrationRole } from '@/types/auth';
import { getAuthErrorMessage } from '../errors';
import { pickAuthResultUser, pickSessionUser, type SessionUserView } from '../session';
import { registerFormSchema, type RegisterFormInput, type RegisterFormValues } from '../validation';
import { AuthCardShell, AuthSessionLoading } from './auth-card-shell';

interface RegisterFormProps {
  readonly nextPath: string | null;
  readonly initialRole?: RegistrationRole | null;
}

const ROLE_OPTIONS: readonly {
  readonly value: RegistrationRole;
  readonly title: string;
  readonly description: string;
  readonly icon: typeof ShoppingBag;
}[] = [
  {
    value: 'user',
    title: 'Buy',
    description: 'Shop pre-loved finds, place orders and leave reviews for sellers.',
    icon: ShoppingBag,
  },
  {
    value: 'seller',
    title: 'Sell',
    description: 'Open a seller account and submit it for approval to start listing.',
    icon: Store,
  },
];

/**
 * Account registration with the buyer/seller role choice (AUTH-03, AUTH-04).
 * BetterAuth creates the account and signs it in; the session is then checked
 * so the user lands on the right dashboard, or the safe `next` path.
 */
export function RegisterForm({ nextPath, initialRole }: RegisterFormProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useAppForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: createFormResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: initialRole ?? 'user',
      image: '',
    },
  });

  const selectedRole = form.watch('role') ?? 'user';

  const existingUser = pickSessionUser(session?.user);
  const existingRedirect =
    existingUser !== null
      ? getPostLoginRedirectPath(existingUser.role, existingUser.sellerStatus, nextPath)
      : null;

  useEffect(() => {
    if (isPending || existingRedirect === null) {
      return;
    }
    clearToken();
    router.replace(existingRedirect);
  }, [isPending, existingRedirect, router]);

  if (isPending || existingUser !== null) {
    return (
      <AuthSessionLoading
        label={existingUser !== null ? 'You are already signed in. Redirectingâ€¦' : undefined}
      />
    );
  }

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);
  const isSubmitting = form.formState.isSubmitting;
  const loginHref = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login';

  const handleSubmit = async (values: RegisterFormValues) => {
    form.clearErrors('root.server');

    const image = values.image?.trim() ?? '';
    const role: RegistrationRole = values.role;

    try {
      const result = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        role,
        ...(image.length > 0 ? { image } : {}),
      });

      if (result.error) {
        form.setError('root.server', {
          type: 'server',
          message: getAuthErrorMessage(
            result.error,
            'We could not create your account right now. Please check your details and try again.',
          ),
        });
        return;
      }

      let signedUpUser: SessionUserView | null = pickAuthResultUser(result.data);
      if (signedUpUser === null) {
        try {
          const sessionResult = await authClient.getSession();
          signedUpUser = pickSessionUser(sessionResult.data?.user);
        } catch {
          signedUpUser = null;
        }
      }

      if (signedUpUser === null) {
        form.setError('root.server', {
          type: 'server',
          message:
            'Your account was created, but we could not read your session. Please log in to continue.',
        });
        return;
      }

      clearToken();
      const target = getPostLoginRedirectPath(
        signedUpUser.role,
        signedUpUser.sellerStatus,
        nextPath,
      );
      toast.success('Account created', {
        description:
          signedUpUser.role === 'seller' && signedUpUser.sellerStatus !== 'approved'
            ? 'Your seller account is pending review. You can track its status from the seller dashboard.'
            : `Welcome to Bechedaw.com${signedUpUser.name ? `, ${signedUpUser.name}` : ''}.`,
      });
      router.replace(target);
      router.refresh();
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          name: 'name',
          email: 'email',
          password: 'password',
          confirmPassword: 'confirmPassword',
          role: 'role',
          image: 'image',
        },
        setRootWhenFieldsExist: true,
      });
      if (
        getRootFormError(form.formState.errors as Partial<Record<string, unknown>>) === undefined
      ) {
        form.setError('root.server', {
          type: 'server',
          message: getAuthErrorMessage(
            error,
            'We could not create your account right now. Please check your connection and try again.',
          ),
        });
      }
    }
  };

  return (
    <AuthCardShell
      eyebrow={selectedRole === 'seller' ? 'Seller registration' : 'Join the community'}
      title="Create your account"
      description="Join Bechedaw.com to shop pre-loved finds, track orders and leave reviews. You can choose to sell as well."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-5">
          {rootError ? <FormAlert variant="error" message={rootError} /> : null}

          <FormField
            control={form.control}
            name="role"
            render={({ field, fieldState }) => (
              <FormItem className="grid gap-2">
                <FormLabel>How do you want to use Bechedaw?</FormLabel>
                <div
                  role="radiogroup"
                  aria-label="Account type"
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? 'register-role-error' : undefined}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const selected = field.value === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={isSubmitting}
                        onClick={() => field.onChange(option.value)}
                        onBlur={field.onBlur}
                        className={cn(
                          'relative flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                          selected
                            ? 'border-primary bg-secondary/70 shadow-soft'
                            : 'border-border bg-card hover:border-primary/30 hover:bg-secondary/40',
                        )}
                      >
                        <span
                          className={cn(
                            'flex size-10 shrink-0 items-center justify-center rounded-xl',
                            selected
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-primary',
                          )}
                          aria-hidden="true"
                        >
                          <Icon className="size-5" />
                        </span>
                        <span className="grid gap-1 pr-4">
                          <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            {option.title}
                            {selected ? (
                              <Check className="size-4 text-primary" aria-hidden="true" />
                            ) : null}
                          </span>
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {option.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {fieldState.invalid ? (
                  <p
                    id="register-role-error"
                    role="alert"
                    className="text-sm font-medium text-destructive"
                  >
                    {fieldState.error?.message}
                  </p>
                ) : null}
                {selectedRole === 'seller' ? (
                  <p className="rounded-xl border border-border/80 bg-secondary/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                    Seller accounts are reviewed by an admin before listings go live. You can finish
                    your shop details from the seller dashboard after signing up.
                  </p>
                ) : null}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    autoComplete="name"
                    maxLength={80}
                    placeholder="Your full name"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        {...field}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Create a password"
                        disabled={isSubmitting}
                        className="pr-12"
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      disabled={isSubmitting}
                      className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    6-128 characters with at least one uppercase and one lowercase letter.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm password</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        {...field}
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        disabled={isSubmitting}
                        className="pr-12"
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showConfirmPassword}
                      disabled={isSubmitting}
                      className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profile image URL (optional)</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ''}
                    type="url"
                    inputMode="url"
                    autoComplete="photo"
                    maxLength={2048}
                    placeholder="https://example.com/your-photo.jpg"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Use a public http(s) link to a square photo. Image uploads aren&apos;t available
                  yet; you can add or change this later from your profile.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Creating accountâ€¦
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>
      </Form>

      <p className="border-t border-border/70 pt-5 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={loginHref}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthCardShell>
  );
}
