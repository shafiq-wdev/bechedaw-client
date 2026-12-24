'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { authClient } from '@/lib/auth/auth-client';
import { getPostLoginRedirectPath } from '@/lib/auth/redirects';
import { clearToken } from '@/lib/auth/token-store';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { getAuthErrorMessage } from '../errors';
import { pickAuthResultUser, pickSessionUser, type SessionUserView } from '../session';
import { loginFormSchema, type LoginFormInput, type LoginFormValues } from '../validation';
import { AuthCardShell, AuthSessionLoading } from './auth-card-shell';

interface LoginFormProps {
  readonly nextPath: string | null;
}

/**
 * Email/password sign-in with BetterAuth (AUTH-01, AUTH-02). Existing sessions
 * are sent straight to their role dashboard (or the safe `next` path), and
 * successful sign-in refreshes the in-memory API token before navigating.
 */
export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [showPassword, setShowPassword] = useState(false);

  const form = useAppForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: createFormResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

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
        label={existingUser !== null ? 'You are already signed in. Redirecting…' : undefined}
      />
    );
  }

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);
  const isSubmitting = form.formState.isSubmitting;
  const registerHref = nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : '/register';

  const handleSubmit = async (values: LoginFormValues) => {
    form.clearErrors('root.server');

    try {
      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe ?? true,
      });

      if (result.error) {
        form.setError('root.server', {
          type: 'server',
          message: getAuthErrorMessage(
            result.error,
            'We could not sign you in right now. Please try again.',
          ),
        });
        return;
      }

      let signedInUser: SessionUserView | null = pickAuthResultUser(result.data);
      if (signedInUser === null) {
        try {
          const sessionResult = await authClient.getSession();
          signedInUser = pickSessionUser(sessionResult.data?.user);
        } catch {
          signedInUser = null;
        }
      }

      if (signedInUser === null) {
        form.setError('root.server', {
          type: 'server',
          message:
            'You are signed in, but we could not read your account details. Please refresh the page and try again.',
        });
        return;
      }

      clearToken();
      const target = getPostLoginRedirectPath(
        signedInUser.role,
        signedInUser.sellerStatus,
        nextPath,
      );
      toast.success('Welcome back', {
        description: signedInUser.name
          ? `You are signed in as ${signedInUser.name}.`
          : 'You are now signed in.',
      });
      router.replace(target);
      router.refresh();
    } catch (error) {
      applyApiErrorToForm(error, form.setError);
      if (
        getRootFormError(form.formState.errors as Partial<Record<string, unknown>>) === undefined
      ) {
        form.setError('root.server', {
          type: 'server',
          message: getAuthErrorMessage(
            error,
            'We could not sign you in right now. Please check your connection and try again.',
          ),
        });
      }
    }
  };

  return (
    <AuthCardShell
      eyebrow="Welcome back"
      title="Log in to Bechedaw.com"
      description="Pick up where you left off with your orders, reviews and saved finds."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-5">
          {rootError ? <FormAlert variant="error" message={rootError} /> : null}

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
                      autoComplete="current-password"
                      placeholder="Enter your password"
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
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <div className="flex items-start gap-2.5">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={field.value ?? true}
                  onChange={(event) => field.onChange(event.target.checked)}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:opacity-50"
                />
                <div className="grid gap-0.5">
                  <Label htmlFor="login-remember" className="font-medium">
                    Remember me on this device
                  </Label>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Keeps your session signed in when you come back in this browser.
                  </p>
                </div>
              </div>
            )}
          />

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Signing in…
              </>
            ) : (
              'Log in'
            )}
          </Button>
        </form>
      </Form>

      <p className="border-t border-border/70 pt-5 text-center text-sm text-muted-foreground">
        New to Bechedaw?{' '}
        <Link
          href={registerHref}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthCardShell>
  );
}
