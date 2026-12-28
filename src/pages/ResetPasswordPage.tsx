import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CircleAlert, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { copy } from "@/lib/copy";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function ResetPasswordPage() {
  const { user, recoveryMode, loading, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Spinner aria-label={copy.common.loading} />
      </div>
    );
  }

  const canReset = Boolean(user || recoveryMode);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(copy.auth.passwordMinLength);
      return;
    }
    if (password !== confirm) {
      setError(copy.auth.passwordMismatch);
      return;
    }
    setPending(true);
    try {
      await updatePassword(password);
      toast.success(copy.auth.passwordUpdated);
      navigate(user?.role === "admin" ? "/admin" : "/login", { replace: true });
    } catch (caughtError) {
      const msg =
        caughtError instanceof Error ? caughtError.message : copy.common.error;
      setError(msg);
      toast.error(msg);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-4 py-8">
      <div
        className="bg-blueprint-grid pointer-events-none absolute inset-0 text-foreground/20 opacity-50"
        aria-hidden
      />
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <Card className="relative z-10 w-full max-w-md overflow-hidden border-border/80 pt-0 shadow-lg">
        <div className="relative overflow-hidden border-b border-white/10 bg-hero px-6 py-6 text-hero-foreground">
          <div
            className="bg-blueprint-grid pointer-events-none absolute inset-0 text-white/30 opacity-50"
            aria-hidden
          />
          <div className="relative flex items-center gap-3.5">
            <BrandLogo className="size-12 rounded-xl border-white/15 bg-white shadow-md" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-brand-accent">
                {copy.app.name}
              </p>
              <h1 className="text-lg font-bold tracking-tight text-hero-foreground">
                {copy.auth.resetTitle}
              </h1>
              <p className="text-xs text-hero-muted">
                {copy.auth.resetDescription}
              </p>
            </div>
          </div>
        </div>

        {!canReset ? (
          <>
            <CardContent className="pt-6">
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>
                  {copy.auth.invalidRecoverySession}
                </AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter className="justify-between gap-2">
              <Button variant="ghost" render={<Link to="/" />}>
                <ArrowLeft data-icon="inline-start" />
                {copy.app.home}
              </Button>
              <Button render={<Link to="/login" />}>
                {copy.auth.requestNewLink}
              </Button>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={onSubmit}>
            <CardContent className="pt-6">
              <FieldGroup>
                <Field data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor="new-password">
                    {copy.auth.newPassword}
                  </FieldLabel>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                </Field>
                <Field data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor="confirm-password">
                    {copy.auth.confirmPassword}
                  </FieldLabel>
                  <Input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                  <FieldError>{error}</FieldError>
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter className="mt-4 justify-between gap-2">
              <Button variant="ghost" type="button" render={<Link to="/login" />}>
                <ArrowLeft data-icon="inline-start" />
                {copy.auth.backToLogin}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner
                    data-icon="inline-start"
                    aria-label={copy.common.loading}
                  />
                ) : (
                  <KeyRound data-icon="inline-start" />
                )}
                {copy.auth.saveNewPassword}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
