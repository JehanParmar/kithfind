// Auth 01 — KithFind sign in / create account.
// Layout and styling adapted from Login 1 by Hirael <https://hirael.com/blocks/auth/login-01>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

"use client";

import * as React from "react";
import { ArrowRight, Eye, EyeOff, Loader2, Sparkles, User } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

const ENTER =
  "animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";
const SWAP =
  "animate-in fade-in slide-in-from-bottom-1 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";

const stagger = (index: number, step = 60): React.CSSProperties => ({
  animationDelay: `${index * step}ms`,
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEST_IDS = ["kith-test-01", "demo.tester@university.edu"];

export type AuthMode = "login" | "register";
export type CampusRole = "Student" | "Faculty" | "Staff";

export interface AuthSubmitPayload {
  mode: AuthMode;
  identifier: string;
  password: string;
  fullName: string;
  role: CampusRole;
  department: string;
  remember: boolean;
}

export interface Auth01Props {
  /** Called after validation passes (sign in or register). */
  onSubmit: (payload: AuthSubmitPayload) => void;
  /** Opens the pre-populated QA sandbox (KITH-TEST-01). */
  onTestAccount: () => void;
  /** Opens a clean workspace with 0 items. */
  onFreshAccount: () => void;
}

const BrandMark = ({ className }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect width="48" height="48" rx="12" fill="currentColor" />
      <circle cx="24" cy="22" r="10" stroke="var(--card)" strokeWidth="3.2" />
      <circle cx="24" cy="22" r="3.5" fill="#477DBB" />
      <path
        d="M17 33L24 39.5L31 33"
        stroke="var(--card)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// Password input with show/hide toggle, built on InputGroup.
interface PasswordFieldProps extends Omit<
  React.ComponentProps<"input">,
  "type"
> {
  toggleLabel?: { show: string; hide: string };
}

const PasswordField = ({
  toggleLabel = { show: "Show password", hide: "Hide password" },
  className,
  ...props
}: PasswordFieldProps) => {
  const [visible, setVisible] = React.useState(false);
  return (
    <InputGroup data-slot="password-input-field" className={className}>
      <InputGroupInput type={visible ? "text" : "password"} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          type="button"
          size="icon-sm"
          aria-label={visible ? toggleLabel.hide : toggleLabel.show}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
};

const ROLES: CampusRole[] = ["Student", "Faculty", "Staff"];

const RoleSelect = ({
  value,
  onChange,
}: {
  value: CampusRole;
  onChange: (r: CampusRole) => void;
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="University role"
      className="grid grid-cols-3 gap-2"
    >
      {ROLES.map((r) => {
        const active = r === value;
        return (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(r)}
            className={cn(
              "h-10 cursor-pointer rounded-md border text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            {r}
          </button>
        );
      })}
    </div>
  );
};

type Errors = Partial<{
  fullName: string;
  identifier: string;
  department: string;
  password: string;
}>;

const Auth01 = ({ onSubmit, onTestAccount, onFreshAccount }: Auth01Props) => {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [fullName, setFullName] = React.useState("");
  const [identifier, setIdentifier] = React.useState("");
  const [department, setDepartment] = React.useState("");
  const [role, setRole] = React.useState<CampusRole>("Student");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState<Errors>({});
  const [pending, setPending] = React.useState(false);

  const isRegister = mode === "register";

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrors({});
    setPassword("");
  };

  const validate = (): Errors => {
    const next: Errors = {};
    const id = identifier.trim();
    const isTest = !isRegister && TEST_IDS.includes(id.toLowerCase());

    if (isRegister && !fullName.trim()) next.fullName = "Enter your full name.";

    if (!id) {
      next.identifier = isRegister
        ? "Enter your university email."
        : "Enter your university email or campus ID.";
    } else if (isRegister && !EMAIL_PATTERN.test(id)) {
      next.identifier = "That doesn't look like a valid email.";
    } else if (!isRegister && id.includes("@") && !EMAIL_PATTERN.test(id)) {
      next.identifier = "That doesn't look like a valid email.";
    }

    if (isRegister && !department.trim())
      next.department = "Enter your department.";

    if (!isTest) {
      if (!password) next.password = "Enter your password.";
      else if (isRegister && password.length < 6)
        next.password = "Use at least 6 characters.";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    await new Promise((r) => setTimeout(r, 600));
    setPending(false);
    onSubmit({
      mode,
      identifier: identifier.trim(),
      password,
      fullName: fullName.trim(),
      role,
      department: department.trim(),
      remember,
    });
  };

  const clearError = (key: keyof Errors) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  return (
    <section
      data-slot="auth"
      className="relative isolate flex min-h-svh items-center justify-center bg-background py-12 md:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="mx-auto w-full max-w-md px-4 sm:px-6">
        <div
          data-slot="auth-card"
          className={cn(ENTER, "rounded-sm border border-border bg-card")}
          style={{ boxShadow: "8px 8px 0 0 var(--border)" }}
        >
          <div
            data-slot="auth-header"
            className="flex flex-col items-center gap-4 border-b border-border px-6 pb-6 pt-8 sm:px-8"
          >
            <BrandMark className={cn(ENTER, "size-9 text-primary")} />
            <div
              key={mode}
              className={cn(SWAP, "flex flex-col items-center gap-1 text-center")}
            >
              <h1 className="font-serif text-3xl font-medium tracking-tight">
                {isRegister ? "Create your account" : "Welcome back"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {isRegister
                  ? "Join your campus recovery network in under a minute."
                  : "Sign in to find or return what's been lost on campus."}
              </p>
            </div>
          </div>

          <form
            data-slot="auth-form"
            noValidate
            style={stagger(3)}
            className={cn(ENTER, "p-6 sm:p-8")}
            onSubmit={handleSubmit}
          >
            <FieldGroup key={mode} className={cn(SWAP, "gap-5")}>
              {isRegister && (
                <Field
                  className="gap-1.5"
                  data-invalid={Boolean(errors.fullName) || undefined}
                >
                  <FieldLabel
                    htmlFor="auth-name"
                    className="text-xs uppercase text-muted-foreground"
                  >
                    Full name
                  </FieldLabel>
                  <Input
                    id="auth-name"
                    placeholder="Rohan Sharma"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearError("fullName");
                    }}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName) || undefined}
                    aria-describedby={
                      errors.fullName ? "auth-name-error" : undefined
                    }
                  />
                  <FieldError id="auth-name-error" className="text-xs">
                    {errors.fullName}
                  </FieldError>
                </Field>
              )}

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.identifier) || undefined}
              >
                <FieldLabel
                  htmlFor="auth-identifier"
                  className="text-xs uppercase text-muted-foreground"
                >
                  {isRegister ? "University email" : "Email or campus ID"}
                </FieldLabel>
                <Input
                  id="auth-identifier"
                  type={isRegister ? "email" : "text"}
                  placeholder={
                    isRegister ? "you@university.edu" : "you@university.edu or KITH-TEST-01"
                  }
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    clearError("identifier");
                  }}
                  autoComplete={isRegister ? "email" : "username"}
                  aria-invalid={Boolean(errors.identifier) || undefined}
                  aria-describedby={
                    errors.identifier ? "auth-identifier-error" : undefined
                  }
                />
                <FieldError id="auth-identifier-error" className="text-xs">
                  {errors.identifier}
                </FieldError>
              </Field>

              {isRegister && (
                <>
                  <Field className="gap-1.5">
                    <FieldLabel className="text-xs uppercase text-muted-foreground">
                      I am a
                    </FieldLabel>
                    <RoleSelect value={role} onChange={setRole} />
                  </Field>

                  <Field
                    className="gap-1.5"
                    data-invalid={Boolean(errors.department) || undefined}
                  >
                    <FieldLabel
                      htmlFor="auth-department"
                      className="text-xs uppercase text-muted-foreground"
                    >
                      Department
                    </FieldLabel>
                    <Input
                      id="auth-department"
                      placeholder="Computer Science & Eng."
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        clearError("department");
                      }}
                      autoComplete="organization-title"
                      aria-invalid={Boolean(errors.department) || undefined}
                      aria-describedby={
                        errors.department ? "auth-department-error" : undefined
                      }
                    />
                    <FieldError id="auth-department-error" className="text-xs">
                      {errors.department}
                    </FieldError>
                  </Field>
                </>
              )}

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.password) || undefined}
              >
                <div className="flex items-center justify-between">
                  <FieldLabel
                    htmlFor="auth-password"
                    className="text-xs uppercase text-muted-foreground"
                  >
                    Password
                  </FieldLabel>
                  {!isRegister && (
                    <a
                      href="#"
                      onClick={(e) => e.preventDefault()}
                      className="text-xs uppercase text-muted-foreground transition-colors hover:text-foreground"
                    >
                      Forgot?
                    </a>
                  )}
                </div>
                <PasswordField
                  id="auth-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                  }}
                  placeholder={isRegister ? "At least 6 characters" : "••••••••"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  aria-invalid={Boolean(errors.password) || undefined}
                  aria-describedby={
                    errors.password ? "auth-password-error" : undefined
                  }
                />
                <FieldError id="auth-password-error" className="text-xs">
                  {errors.password}
                </FieldError>
              </Field>

              {!isRegister && (
                <Field orientation="horizontal" className="gap-2">
                  <Checkbox
                    id="auth-remember"
                    checked={remember}
                    onCheckedChange={(v) => setRemember(v === true)}
                  />
                  <FieldLabel
                    htmlFor="auth-remember"
                    className="cursor-pointer text-xs font-normal text-muted-foreground"
                  >
                    Keep me signed in
                  </FieldLabel>
                </Field>
              )}

              <Button
                type="submit"
                variant="default"
                size="lg"
                disabled={pending}
                className="group"
              >
                {pending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {isRegister ? "Creating account…" : "Signing in…"}
                  </>
                ) : (
                  <>
                    {isRegister ? "Create account" : "Sign in"}
                    <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                  </>
                )}
              </Button>

              <FieldSeparator className="[&_[data-slot=field-separator-content]]:bg-card">
                or look around first
              </FieldSeparator>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Button type="button" variant="outline" onClick={onTestAccount}>
                  <Sparkles className="size-4" />
                  Demo account
                </Button>
                <Button type="button" variant="outline" onClick={onFreshAccount}>
                  <User className="size-4" />
                  Fresh workspace
                </Button>
              </div>
            </FieldGroup>
          </form>

          <div
            data-slot="auth-footer"
            className="border-t border-border px-6 py-4 text-center sm:px-8"
          >
            <p className="text-xs text-muted-foreground">
              {isRegister ? "Already have an account? " : "No account yet? "}
              <button
                type="button"
                onClick={() => switchMode(isRegister ? "login" : "register")}
                className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
              >
                {isRegister ? "Sign in" : "Create one"}
              </button>
            </p>
          </div>
        </div>

        <p
          style={stagger(5)}
          className={cn(
            ENTER,
            "mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs uppercase text-muted-foreground",
          )}
        >
          <span>University members only</span>
          <span aria-hidden className="text-border">
            |
          </span>
          <span>Private in-app messaging</span>
        </p>
      </div>
    </section>
  );
};

export default Auth01;
