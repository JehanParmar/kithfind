// KithFind authentication: sign in, create account, password recovery.
// Layout inspired by Login 1 from Hirael <https://hirael.com/blocks/auth/login-01>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  Sparkles,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { KithFindMark } from "@/components/brand";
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

const LABEL = "text-xs font-medium uppercase tracking-wide text-muted-foreground";
// 16px on phones prevents iOS zoom-on-focus; 44px touch targets below sm.
const FIELD_SIZE = "h-11 text-base sm:h-10 sm:text-sm";

export type AuthMode = "login" | "register" | "forgot";
export type CampusRole = "Student" | "Faculty" | "Staff";

export interface AuthSubmitPayload {
  mode: "login" | "register";
  identifier: string;
  password: string;
  fullName: string;
  role: CampusRole;
  remember: boolean;
}

export interface AuthProps {
  /** Called after validation passes (sign in or register). */
  onSubmit: (payload: AuthSubmitPayload) => void;
  /** Opens the pre-populated QA sandbox (KITH-TEST-01). */
  onTestAccount: () => void;
  /** Opens a clean guest workspace. */
  onGuest: () => void;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function passwordStrength(pw: string) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  score = Math.max(1, score);
  return { score, label: ["", "Weak", "Fair", "Good", "Strong"][score] };
}

const STRENGTH_COLOR = ["", "bg-destructive", "bg-slate-400", "bg-[#315D9B]", "bg-[#123D32]"];

type Toast = { kind: "success" | "error"; message: string } | null;

const ToastBanner = ({ toast }: { toast: Toast }) => {
  if (!toast) return null;
  const Icon = toast.kind === "success" ? CircleCheck : CircleAlert;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4"
      style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
    >
      <div
        role="status"
        aria-live="polite"
        key={toast.message}
        className={cn(
          SWAP,
          "pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-md border bg-card px-4 py-2.5 text-sm shadow-lg",
          toast.kind === "success" ? "border-[#123D32]/25" : "border-destructive/40",
        )}
      >
        <Icon
          aria-hidden
          className={cn(
            "size-4 shrink-0",
            toast.kind === "success" ? "text-[#123D32]" : "text-destructive",
          )}
        />
        <span className="font-medium">{toast.message}</span>
      </div>
    </div>
  );
};

/* Password input with an animated show/hide toggle. */
interface PasswordFieldProps extends Omit<React.ComponentProps<"input">, "type"> {
  toggleLabel?: { show: string; hide: string };
}

const PasswordField = ({
  toggleLabel = { show: "Show password", hide: "Hide password" },
  className,
  ...props
}: PasswordFieldProps) => {
  const [visible, setVisible] = React.useState(false);
  return (
    <InputGroup data-slot="password-input-field" className={cn("h-11 sm:h-10", className)}>
      <InputGroupInput
        type={visible ? "text" : "password"}
        className="h-full text-base sm:text-sm"
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          type="button"
          size="icon-sm"
          aria-label={visible ? toggleLabel.hide : toggleLabel.show}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="size-9 sm:size-8"
        >
          <span className="relative block size-4">
            <Eye
              className={cn(
                "absolute inset-0 size-4 transition-all duration-200 motion-reduce:transition-none",
                visible ? "scale-50 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
              )}
            />
            <EyeOff
              className={cn(
                "absolute inset-0 size-4 transition-all duration-200 motion-reduce:transition-none",
                visible ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0",
              )}
            />
          </span>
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
}) => (
  <div role="radiogroup" aria-label="University role" className="grid grid-cols-3 gap-2">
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
            "h-11 cursor-pointer rounded-md border text-sm font-medium outline-none transition-colors duration-150 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 active:scale-[0.98] motion-reduce:transition-none sm:h-10",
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

const StrengthMeter = ({ password }: { password: string }) => {
  const { score, label } = passwordStrength(password);
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
              i <= score ? STRENGTH_COLOR[score] : "bg-border",
            )}
          />
        ))}
      </div>
      <span className="w-12 text-right text-xs text-muted-foreground">
        {password ? label : "\u00a0"}
      </span>
    </div>
  );
};

type Errors = Partial<{
  fullName: string;
  identifier: string;
  password: string;
  confirm: string;
  terms: string;
}>;

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

const Auth02 = ({ onSubmit, onTestAccount, onGuest }: AuthProps) => {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [fullName, setFullName] = React.useState("");
  const [identifier, setIdentifier] = React.useState("");
  const [role, setRole] = React.useState<CampusRole>("Student");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [terms, setTerms] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [pending, setPending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [cooldown, setCooldown] = React.useState(0);
  const [toast, setToast] = React.useState<Toast>(null);

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";

  React.useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrors({});
    setPassword("");
    setConfirm("");
    setSent(false);
    setPending(false);
  };

  const clearError = (key: keyof Errors) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const validate = (): Errors => {
    const next: Errors = {};
    const id = identifier.trim();

    if (isForgot) {
      if (!id) next.identifier = "Enter the email you signed up with.";
      else if (!EMAIL_PATTERN.test(id)) next.identifier = "That doesn’t look like a valid email.";
      return next;
    }

    const isTest = isLogin && TEST_IDS.includes(id.toLowerCase());

    if (isRegister && !fullName.trim()) next.fullName = "Enter your full name.";

    if (!id) {
      next.identifier = isRegister ? "Enter your university email." : "Enter your university email or campus ID.";
    } else if (isRegister && !EMAIL_PATTERN.test(id)) {
      next.identifier = "That doesn’t look like a valid email.";
    } else if (isLogin && id.includes("@") && !EMAIL_PATTERN.test(id)) {
      next.identifier = "That doesn’t look like a valid email.";
    }

    if (!isTest) {
      if (!password) next.password = "Enter your password.";
      else if (isRegister && password.length < 8) next.password = "Use at least 8 characters.";
    }

    if (isRegister) {
      if (!confirm) next.confirm = "Confirm your password.";
      else if (confirm !== password) next.confirm = "Passwords don’t match.";
      if (!terms) next.terms = "Accept the terms to create your account.";
    }
    return next;
  };

  const focusFirstError = (errs: Errors) => {
    const order: [keyof Errors, string][] = [
      ["fullName", "auth-name"],
      ["identifier", "auth-identifier"],
      ["password", "auth-password"],
      ["confirm", "auth-confirm"],
      ["terms", "auth-terms"],
    ];
    const first = order.find(([k]) => errs[k]);
    if (first) window.setTimeout(() => document.getElementById(first[1])?.focus(), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setToast({ kind: "error", message: "Please check the highlighted fields." });
      focusFirstError(next);
      return;
    }

    setPending(true);
    await new Promise((r) => setTimeout(r, 650));
    setPending(false);

    if (isForgot) {
      setSent(true);
      setCooldown(30);
      setToast({ kind: "success", message: "Recovery link sent." });
      return;
    }

    setToast({
      kind: "success",
      message: isRegister ? "Account created. Welcome to KithFind!" : "Signed in. Opening your workspace…",
    });
    await new Promise((r) => setTimeout(r, 450));
    onSubmit({
      mode: isRegister ? "register" : "login",
      identifier: identifier.trim(),
      password,
      fullName: fullName.trim(),
      role,
      remember: isRegister ? true : remember,
    });
  };

  const resend = () => {
    if (cooldown > 0) return;
    setCooldown(30);
    setToast({ kind: "success", message: "Another recovery link is on its way." });
  };

  const quickLaunch = (kind: "demo" | "guest") => {
    setToast({
      kind: "success",
      message: kind === "demo" ? "Opening the demo workspace…" : "Opening as a guest…",
    });
    window.setTimeout(kind === "demo" ? onTestAccount : onGuest, 350);
  };

  const heading = isForgot
    ? sent
      ? "Check your inbox"
      : "Forgot your password?"
    : isRegister
    ? "Create your account"
    : "Welcome back";

  const subheading = isForgot
    ? sent
      ? `If an account exists for ${identifier.trim()}, a recovery link is on its way.`
      : "Enter your email address and we’ll help you get back into your account."
    : isRegister
    ? "Join your campus community and help belongings find their way home."
    : "Sign in to find or return what’s been lost on campus.";

  return (
    <section
      data-slot="auth"
      className="kf-auth relative isolate flex min-h-dvh items-center justify-center overflow-x-hidden bg-background px-4 sm:px-6"
      style={{
        paddingTop: "max(1.5rem, env(safe-area-inset-top))",
        paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
      }}
    >
      <div aria-hidden className="kf-auth-grid pointer-events-none absolute inset-0 -z-10" />
      <ToastBanner toast={toast} />

      <div className="mx-auto w-full max-w-[430px] py-6">
        <div
          data-slot="auth-card"
          className={cn(ENTER, "kf-auth-card rounded-md border border-border bg-card")}
        >
          {/* HEADER */}
          <div
            data-slot="auth-header"
            className="flex flex-col items-center gap-4 border-b border-border px-6 pb-6 pt-8 sm:px-8"
          >
            <div style={stagger(1)} className={ENTER}>
              {isForgot && sent ? (
                <span className="kf-pop flex size-11 items-center justify-center rounded-full bg-[#EAF3EF] text-[#123D32]">
                  <MailCheck className="size-5" />
                </span>
              ) : (
                <KithFindMark size={40} />
              )}
            </div>
            <div
              key={`${mode}-${sent}`}
              className={cn(SWAP, "flex flex-col items-center gap-2 text-center")}
            >
              <h1 className="font-serif text-[1.9rem] font-medium leading-[1.15] tracking-tight text-foreground sm:text-[2.1rem]">
                {heading}
              </h1>
              <p className="max-w-[320px] text-[13px] leading-relaxed text-muted-foreground">
                {subheading}
              </p>
            </div>
          </div>

          {/* FORM / CONFIRMATION */}
          {isForgot && sent ? (
            <div style={stagger(2)} className={cn(ENTER, "space-y-3 p-6 sm:p-8")}>
              <Button size="lg" className="h-12 w-full sm:h-11" onClick={() => switchMode("login")}>
                <ArrowLeft className="size-4" /> Return to login
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12 w-full sm:h-10"
                disabled={cooldown > 0}
                onClick={resend}
              >
                {cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend link"}
              </Button>
              <p className="pt-1 text-center text-xs leading-relaxed text-muted-foreground">
                This prototype doesn’t send real email yet, so no message will arrive.
              </p>
            </div>
          ) : (
            <form
              data-slot="auth-form"
              noValidate
              style={stagger(3)}
              className={cn(ENTER, "p-6 sm:p-8")}
              onSubmit={handleSubmit}
            >
              <FieldGroup key={mode} className={cn(SWAP, isRegister ? "gap-4" : "gap-5")}>
                {isRegister && (
                  <Field className="gap-1.5" data-invalid={Boolean(errors.fullName) || undefined}>
                    <FieldLabel htmlFor="auth-name" className={LABEL}>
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
                      className={FIELD_SIZE}
                      aria-invalid={Boolean(errors.fullName) || undefined}
                      aria-describedby={errors.fullName ? "auth-name-error" : undefined}
                    />
                    <FieldError id="auth-name-error" className="text-xs">
                      {errors.fullName}
                    </FieldError>
                  </Field>
                )}

                <Field className="gap-1.5" data-invalid={Boolean(errors.identifier) || undefined}>
                  <FieldLabel htmlFor="auth-identifier" className={LABEL}>
                    {isLogin ? "Email or campus ID" : isRegister ? "University email" : "Email address"}
                  </FieldLabel>
                  <Input
                    id="auth-identifier"
                    type={isLogin ? "text" : "email"}
                    inputMode={isLogin ? "text" : "email"}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={isLogin ? "you@university.edu or campus ID" : "you@university.edu"}
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      clearError("identifier");
                    }}
                    autoComplete={isLogin ? "username" : "email"}
                    className={FIELD_SIZE}
                    aria-invalid={Boolean(errors.identifier) || undefined}
                    aria-describedby={errors.identifier ? "auth-identifier-error" : undefined}
                  />
                  <FieldError id="auth-identifier-error" className="text-xs">
                    {errors.identifier}
                  </FieldError>
                </Field>

                {isRegister && (
                  <Field className="gap-1.5">
                    <FieldLabel className={LABEL}>University role</FieldLabel>
                    <RoleSelect value={role} onChange={setRole} />
                  </Field>
                )}

                {!isForgot && (
                  <Field className="gap-1.5" data-invalid={Boolean(errors.password) || undefined}>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="auth-password" className={LABEL}>
                        Password
                      </FieldLabel>
                      {isLogin && (
                        <button
                          type="button"
                          onClick={() => switchMode("forgot")}
                          className="cursor-pointer rounded-sm py-1 text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <PasswordField
                      id="auth-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError("password");
                      }}
                      placeholder={isRegister ? "At least 8 characters" : "••••••••"}
                      autoComplete={isRegister ? "new-password" : "current-password"}
                      aria-invalid={Boolean(errors.password) || undefined}
                      aria-describedby={errors.password ? "auth-password-error" : undefined}
                    />
                    {isRegister && <StrengthMeter password={password} />}
                    <FieldError id="auth-password-error" className="text-xs">
                      {errors.password}
                    </FieldError>
                  </Field>
                )}

                {isRegister && (
                  <Field className="gap-1.5" data-invalid={Boolean(errors.confirm) || undefined}>
                    <FieldLabel htmlFor="auth-confirm" className={LABEL}>
                      Confirm password
                    </FieldLabel>
                    <PasswordField
                      id="auth-confirm"
                      value={confirm}
                      onChange={(e) => {
                        setConfirm(e.target.value);
                        clearError("confirm");
                      }}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      toggleLabel={{ show: "Show confirmation", hide: "Hide confirmation" }}
                      aria-invalid={Boolean(errors.confirm) || undefined}
                      aria-describedby={errors.confirm ? "auth-confirm-error" : undefined}
                    />
                    <FieldError id="auth-confirm-error" className="text-xs">
                      {errors.confirm}
                    </FieldError>
                  </Field>
                )}

                {isLogin && (
                  <Field orientation="horizontal" className="gap-2.5">
                    <Checkbox
                      id="auth-remember"
                      checked={remember}
                      onCheckedChange={(v) => setRemember(v === true)}
                      className="size-[18px]"
                    />
                    <FieldLabel
                      htmlFor="auth-remember"
                      className="cursor-pointer py-1.5 text-[13px] font-normal text-muted-foreground"
                    >
                      Keep me signed in
                    </FieldLabel>
                  </Field>
                )}

                {isRegister && (
                  <Field className="gap-1.5" data-invalid={Boolean(errors.terms) || undefined}>
                    <div className="flex items-start gap-2.5">
                      <Checkbox
                        id="auth-terms"
                        checked={terms}
                        onCheckedChange={(v) => {
                          setTerms(v === true);
                          clearError("terms");
                        }}
                        className="mt-1 size-[18px]"
                        aria-invalid={Boolean(errors.terms) || undefined}
                        aria-describedby={errors.terms ? "auth-terms-error" : undefined}
                      />
                      <FieldLabel
                        htmlFor="auth-terms"
                        className="cursor-pointer py-0.5 text-[13px] font-normal leading-relaxed text-muted-foreground"
                      >
                        I agree to the KithFind Terms of Use and Privacy Policy, and to hand over found items only through campus-approved safe spots.
                      </FieldLabel>
                    </div>
                    <FieldError id="auth-terms-error" className="text-xs">
                      {errors.terms}
                    </FieldError>
                  </Field>
                )}

                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  disabled={pending}
                  className="group h-12 w-full active:scale-[0.99] sm:h-11"
                >
                  {pending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      {isForgot ? "Sending link…" : isRegister ? "Creating account…" : "Signing in…"}
                    </>
                  ) : (
                    <>
                      {isForgot ? "Send recovery link" : isRegister ? "Create account" : "Sign in"}
                      <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </>
                  )}
                </Button>

                {!isForgot && (
                  <>
                    <FieldSeparator className="[&_[data-slot=field-separator-content]]:bg-card [&_[data-slot=field-separator-content]]:text-xs">
                      or look around first
                    </FieldSeparator>

                    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11 sm:h-10"
                        onClick={() => quickLaunch("demo")}
                      >
                        <Sparkles className="size-4" />
                        Demo account
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11 sm:h-10"
                        onClick={() => quickLaunch("guest")}
                      >
                        <User className="size-4" />
                        Browse as guest
                      </Button>
                    </div>
                  </>
                )}
              </FieldGroup>
            </form>
          )}

          {/* FOOTER */}
          <div
            data-slot="auth-footer"
            className="border-t border-border px-6 py-4 text-center sm:px-8"
          >
            <p className="text-[13px] text-muted-foreground">
              {isLogin && (
                <>
                  No account yet?{" "}
                  <FooterLink onClick={() => switchMode("register")}>Create one</FooterLink>
                </>
              )}
              {isRegister && (
                <>
                  Already have an account?{" "}
                  <FooterLink onClick={() => switchMode("login")}>Sign in</FooterLink>
                </>
              )}
              {isForgot && !sent && (
                <>
                  Remembered it? <FooterLink onClick={() => switchMode("login")}>Return to login</FooterLink>
                </>
              )}
              {isForgot && sent && (
                <>
                  Wrong email? <FooterLink onClick={() => setSent(false)}>Try again</FooterLink>
                </>
              )}
            </p>
          </div>
        </div>

        <p
          style={stagger(5)}
          className={cn(
            ENTER,
            "mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] uppercase tracking-wider text-muted-foreground",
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

const FooterLink = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="cursor-pointer rounded-sm px-0.5 py-1 font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/25"
  >
    {children}
  </button>
);

export default Auth02;
