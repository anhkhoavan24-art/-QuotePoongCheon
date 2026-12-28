import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { copy } from "@/lib/copy";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type LocationState = { from?: string };

export function LoginPage() {
  const { isAdmin, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner aria-label={copy.common.loading} />
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to={from} replace />;
  }

  async function onSubmit(event: FormEvent) {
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

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background px-4 py-8">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <BrandLogo className="size-14 rounded-2xl" />
          <p className="text-sm font-semibold tracking-tight text-foreground">
            {copy.app.name}
          </p>
        </div>
        <Card className="w-full shadow-md">
          <CardHeader>
            <CardTitle>{copy.auth.loginTitle}</CardTitle>
            <CardDescription>{copy.auth.requiredForEdit}</CardDescription>
          </CardHeader>
          <form onSubmit={onSubmit}>
            <CardContent>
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
                  <FieldLabel htmlFor="password">{copy.auth.password}</FieldLabel>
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
                <Alert>
                  <AlertDescription>{copy.auth.supabaseHint}</AlertDescription>
                </Alert>
              </FieldGroup>
            </CardContent>
            <CardFooter className="mt-4 justify-between gap-2">
              <Button variant="ghost" type="button" render={<Link to="/" />}>
                {copy.app.home}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner data-icon="inline-start" aria-label={copy.common.loading} />
                ) : null}
                {copy.auth.submit}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
