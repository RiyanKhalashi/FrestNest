"use client";
// Forgot password: 1) the phone number → a 6-digit code by SMS, 2) the code + a new password → signed in.
// The rules are on the server (routes/auth.ts): the code works 5 minutes, 5 wrong tries, a new code after 60 s, 3 an hour.
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, HOME, ApiError, type User } from "@/lib/api";
import { AuthFrame } from "@/components/landing/AuthFrame";
import { Icon } from "@/components/common/Icon";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until a new code may be asked for

  // count the wait down once a second
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await api<{ waitSeconds: number }>("/auth/forgot", { body: { phone } });
      setStep("code"); setCode(""); setWait(r.waitSeconds);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        // a code was sent a moment ago: go on to the code step and show how long to wait
        const m = err.message.match(/wait (\d+) seconds/);
        if (m) { setStep("code"); setWait(+m[1]); }
      }
      setError(err instanceof ApiError ? err.fields.phone?.[0] ?? err.message : "Could not reach the server.");
    }
    setBusy(false);
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const { user } = await api<{ user: User }>("/auth/reset", { body: { phone, code, password } });
      window.location.href = HOME[user.role];
    } catch (err) {
      setError(err instanceof ApiError ? err.fields.password?.[0] ?? err.message : "Could not reach the server.");
      setBusy(false);
    }
  }

  return (
    <AuthFrame>
      {step === "phone" ? (
        <form onSubmit={sendCode}>
          <h1>Forgot your password?</h1>
          <p className="au-lead">Enter the phone number of your account. We will send you a 6-digit code by SMS.</p>
          <div className="au-f"><label htmlFor="ph">Phone number</label><input id="ph" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
          {error && <div className="note bad" style={{ marginBottom: 14 }}>{error}</div>}
          <button className="au-btn" disabled={busy}>{busy ? "Sending…" : "Send code"}</button>
          <p className="au-alt">Remembered it? <Link href="/login">Log in</Link></p>
        </form>
      ) : (
        <form onSubmit={reset}>
          <h1>Enter the code</h1>
          <p className="au-lead">If this number has a FreshNest account, a 6-digit code was sent to it by SMS. The code works for 5 minutes.</p>
          <div className="au-sent"><Icon name="check" size={16} /><b>{phone}</b><button type="button" onClick={() => { setStep("phone"); setError(""); }}>Change number</button></div>
          <div className="au-f"><label htmlFor="code">Code from the SMS</label>
            <input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" placeholder="6 digits" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} required /></div>
          <div className="au-f"><label htmlFor="pw">New password</label>
            <div className="au-pw"><input id="pw" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Icon name="eye" /></button></div></div>
          {error && <div className="note bad" style={{ marginBottom: 14 }}>{error}</div>}
          <button className="au-btn" disabled={busy || code.length !== 6}>{busy ? "Saving…" : "Set new password"}</button>
          <p className="au-alt">
            {wait > 0 ? <span>{`Send a new code in ${wait} s`}</span> : <button type="button" className="au-link" disabled={busy} onClick={() => sendCode()}>Send a new code</button>}
          </p>
        </form>
      )}
    </AuthFrame>
  );
}
