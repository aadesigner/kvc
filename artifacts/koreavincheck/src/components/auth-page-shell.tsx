import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "@/i18n/context";
import { KvdIcon } from "@/components/kvd/sprite";

type Side = "login" | "register" | "generic";

/**
 * Auth pages sit inside the normal site shell (header + footer): one centred card on a soft
 * background.
 */
export function AuthPageShell({ children }: { children: ReactNode; side?: Side }) {
  return (
    <section className="auth-page">
      <div className="wrap">
        <div className="auth-card">
          <div className="auth-box">{children}</div>
        </div>
      </div>
    </section>
  );
}

/** `.field` wrapper: label (+ optional right-hand hint) and an input block. */
export function AuthField({
  id,
  label,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  optional?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        <span>
          {label}
          {optional ? <span style={{ fontWeight: 500, color: "var(--muted)" }}> {optional}</span> : null}
        </span>
        {hint}
      </label>
      {children}
    </div>
  );
}

/** Reference `.input` with optional Show/Hide toggle for passwords. */
export function AuthInput({
  password,
  inputRef,
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: "mail" | "lock" | "user";
  password?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  return (
    <div className={icon ? "input has-ic" : "input"}>
      {icon ? <KvdIcon name={icon} size={18} /> : null}
      <input
        {...props}
        ref={inputRef}
        type={password ? (show ? "text" : "password") : props.type}
        style={password ? { paddingInlineEnd: 74 } : undefined}
      />
      {password ? (
        <button
          className="toggle"
          type="button"
          tabIndex={-1}
          aria-label={show ? t("kv_auth_hide_pw") : t("kv_auth_show_pw")}
          onClick={() => setShow((v) => !v)}
        >
          {show ? t("kv_auth_hide") : t("kv_auth_show")}
        </button>
      ) : null}
    </div>
  );
}

export function AuthAlert({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      style={{
        margin: "0 0 16px",
        padding: "12px 14px",
        borderRadius: 14,
        background: "var(--red-bg)",
        color: "var(--red-d)",
        fontWeight: 700,
        fontSize: 14,
      }}
    >
      {children}
    </div>
  );
}

export function AuthSubmit({ loading, disabled, label, loadingLabel, ...rest }: {
  loading: boolean;
  disabled?: boolean;
  label: string;
  loadingLabel: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled" | "children">) {
  const id = useId();
  return (
    <button
      id={id}
      type="submit"
      className="btn btn-dark btn-lg btn-block btn-shine"
      disabled={disabled}
      aria-busy={loading}
      {...rest}
    >
      {loading ? loadingLabel : label}
      {!loading ? <KvdIcon name="arrow" size={18} /> : null}
    </button>
  );
}

/** Segmented Sign in / Create account switch at the top of the card. */
export function AuthTabs({
  mode,
  onSwitch,
}: {
  mode: "sign-in" | "sign-up";
  onSwitch: (next: "sign-in" | "sign-up") => void;
}) {
  const { t } = useTranslation();
  const items: Array<{ id: "sign-in" | "sign-up"; label: string }> = [
    { id: "sign-in", label: t("sign_in") },
    { id: "sign-up", label: t("kv_register") },
  ];
  return (
    <div className="auth-tabs" role="tablist" data-mode={mode}>
      <span className="auth-tabs-thumb" aria-hidden="true" />
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={mode === it.id}
          className={mode === it.id ? "on" : undefined}
          onClick={() => (mode === it.id ? undefined : onSwitch(it.id))}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Centred heading block: badge icon, title and a short lead. */
export function AuthHead({ title, lead, icon = "shield" }: { title: string; lead: string; icon?: "shield" | "lock" | "user" }) {
  return (
    <header className="auth-head">
      <span className="auth-badge" aria-hidden="true">
        <KvdIcon name={icon} size={26} />
      </span>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
    </header>
  );
}
