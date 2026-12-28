import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { TetHeroArtwork } from "@/components/layout/TetDecorations";
import { TetToggle } from "@/components/layout/TetToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { useTet } from "@/lib/tet-context";
import { cn } from "@/lib/utils";
import { copy } from "@/lib/copy";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type LocationState = { from?: string };

export function LoginPage() {
  const { isAdmin, login, requestPasswordReset, loading } = useAuth();
  const { enabled: tetEnabled } = useTet();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? "/admin";

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [pending, setPending] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Spinner aria-label={copy.common.loading} />
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to={from} replace />;
  }

  async function onLoginSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(email, password);
      toast.success(copy.auth.success);
      navigate(from, { replace: true });
    } catch {
      setError(copy.auth.invalid);
      toast.error(copy.auth.invalid);
    } finally {
      setPending(false);
    }
  }

  async function onForgotSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResetSent(false);
    setPending(true);
    try {
      await requestPasswordReset(email);
      setResetSent(true);
      toast.success(copy.auth.resetLinkSent);
    } catch (caughtError) {
      const msg =
        caughtError instanceof Error && caughtError.message !== "INVALID_EMAIL"
          ? caughtError.message
          : copy.auth.resetLinkFailed;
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
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1">
        <TetToggle />
        <ThemeToggle />
      </div>

      <Card className="relative z-10 w-full max-w-md overflow-hidden border-border/80 pt-0 shadow-lg">
        {/* Brand Header (Tết Crimson-Gold / Steel-Navy) */}
        <div
          className={cn(
            "relative overflow-hidden border-b px-6 py-6 text-hero-foreground",
            tetEnabled
              ? "bg-tet-hero border-amber-400/25"
              : "border-white/10 bg-hero",
          )}
        >
          {tetEnabled ? (
            <TetHeroArtwork />
          ) : (
            <div
              className="bg-blueprint-grid pointer-events-none absolute inset-0 text-white/30 opacity-50"
              aria-hidden
            />
          )}
          <div className="relative flex items-center gap-3.5">
            <BrandLogo className="size-12 rounded-xl border-white/15 bg-white shadow-md" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-brand-accent">
                {copy.app.name}
              </p>
              <h1 className="text-lg font-bold tracking-tight text-hero-foreground">
                {mode === "login"
                  ? copy.auth.loginTitle
                  : copy.auth.forgotTitle}
              </h1>
              <p className="text-xs text-hero-muted">
                {mode === "login"
                  ? copy.auth.requiredForEdit
                  : copy.auth.forgotDescription}
              </p>
            </div>
          </div>
        </div>

        {mode === "login" ? (
          <form onSubmit={onLoginSubmit}>
            <CardContent className="pt-6">
              <FieldGroup>
                <Field data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor="email">{copy.auth.email}</FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                </Field>
                <Field data-invalid={Boolean(error)}>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor="password">
                      {copy.auth.password}
                    </FieldLabel>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setResetSent(false);
                        setMode("forgot");
                      }}
                      className="cursor-pointer text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {copy.auth.forgotPassword}
                    </button>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                  <FieldError>{error}</FieldError>
                </Field>
                <Alert className="bg-surface/70">
                  <AlertDescription>{copy.auth.supabaseHint}</AlertDescription>
                </Alert>
              </FieldGroup>
            </CardContent>
            <CardFooter className="mt-4 justify-between gap-2">
              <Button variant="ghost" type="button" render={<Link to="/" />}>
                <ArrowLeft data-icon="inline-start" />
                {copy.app.home}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner
                    data-icon="inline-start"
                    aria-label={copy.common.loading}
                  />
                ) : null}
                {copy.auth.submit}
              </Button>
            </CardFooter>
          </form>
        ) : (
          <form onSubmit={onForgotSubmit}>
            <CardContent className="pt-6">
              <FieldGroup>
                <Field data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor="reset-email">
                    {copy.auth.email}
                  </FieldLabel>
                  <Input
                    id="reset-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={Boolean(error)}
                    required
                  />
                  <FieldError>{error}</FieldError>
                </Field>

                {resetSent ? (
                  <Alert className="border-success/40 bg-success/10 text-foreground">
                    <CheckCircle2 className="text-success" />
                    <AlertDescription>
                      {copy.auth.resetLinkSent}
                    </AlertDescription>
                  </Alert>
                ) : null}
              </FieldGroup>
            </CardContent>
            <CardFooter className="mt-4 justify-between gap-2">
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setError(null);
                  setResetSent(false);
                  setMode("login");
                }}
              >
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
                  <Mail data-icon="inline-start" />
                )}
                {copy.auth.sendResetLink}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
