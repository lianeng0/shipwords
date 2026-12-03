import { type FormEvent, useState } from 'react';
import { auth } from '~/lib/auth';

export function EmailSignIn() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = sent
        ? await auth.signIn.emailOtp({ email, otp: code.trim() })
        : await auth.emailOtp.sendVerificationOtp({ email, type: 'sign-in' });
      if (result.error) {
        setError(result.error.message ?? 'Sign-in failed. Try again.');
        return;
      }
      if (!sent) setSent(true);
    } catch {
      setError('Sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="action-form" onSubmit={submit}>
      {sent ? (
        <>
          <label>
            Code sent to {email}
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              required
            />
          </label>
          <button type="submit" className="button" disabled={busy}>
            Verify code
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSent(false);
              setCode('');
              setError('');
            }}
          >
            Change email or resend
          </button>
        </>
      ) : (
        <>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <button type="submit" className="button" disabled={busy}>
            Email me a sign-in code
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
