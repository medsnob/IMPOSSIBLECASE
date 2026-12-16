import { useId, useState, type SyntheticEvent } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import type { Language } from '@/lib/types';

export interface EmailCaptureProps {
  actionUrl?: string;
  language?: Language;
}

function EmailCaptureInner({
  actionUrl = '',
  language = 'en',
}: EmailCaptureProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  );
  const [message, setMessage] = useState('');

  const headingId = useId();
  const emailId = useId();
  const isFr = language === 'fr';

  const resolvedAction =
    actionUrl ||
    (typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: Record<string, string> }).env
        ?.PUBLIC_NEWSLETTER_ACTION) ||
    '';

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Honeypot bot trap
    if (honeypot.trim() !== '') {
      setStatus('success');
      setMessage(
        isFr
          ? 'Inscription enregistrée.'
          : 'Subscription recorded.'
      );
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setMessage(
        isFr
          ? 'Veuillez saisir une adresse e-mail valide.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    if (!resolvedAction) {
      // Static-first preview mode when no external form endpoint is configured yet
      setStatus('success');
      setMessage(
        isFr
          ? 'Adresse validée (mode aperçu statique — configurez PUBLIC_NEWSLETTER_ACTION pour connecter Beehiiv, Buttondown ou Formspree).'
          : 'Email validated (static preview mode — set PUBLIC_NEWSLETTER_ACTION to connect Beehiiv, Buttondown, or Formspree).'
      );
      setEmail('');
      return;
    }

    setStatus('submitting');
    setMessage('');
    try {
      const formData = new FormData(event.currentTarget);
      const res = await fetch(resolvedAction, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setStatus('success');
      setMessage(
        isFr
          ? 'Merci. Vous recevrez une alerte sobre lors de la parution du prochain dossier.'
          : 'Confirmed. You will receive a single plain-text dispatch when the next case drops.'
      );
      setEmail('');
    } catch {
      setStatus('error');
      setMessage(
        isFr
          ? 'Impossible de contacter le service d’envoi. Vous pouvez également suivre le flux RSS.'
          : 'Could not reach the dispatch endpoint. You can also subscribe via our RSS feed.'
      );
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="no-print my-10 rounded border border-rule bg-paper-warm p-5 font-sans sm:p-6"
    >
      <div className="max-w-xl">
        <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
          {isFr ? 'Diffusion Sans Paywall' : 'Zero-Paywall Dispatch'}
        </span>
        <h3 id={headingId} className="mt-1 font-serif text-xl font-semibold text-ink">
          {isFr
            ? 'Être prévenu lors de la parution du prochain dossier'
            : 'Get notified when the next case drops'}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
          {isFr
            ? 'Un seul courriel par nouveau dossier documenté. Zéro publicité, zéro pistage, zéro paywall.'
            : 'One quiet note per published case dossier. No ads, no tracking pixels, no paywall.'}
        </p>

        <form
          action={resolvedAction || undefined}
          method="POST"
          onSubmit={handleSubmit}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
          noValidate
        >
          {/* Hidden honeypot field for bot/spam protection */}
          <div aria-hidden="true" className="hidden">
            <label htmlFor="website_url_hp">Leave blank</label>
            <input
              id="website_url_hp"
              name="website_url"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <label htmlFor={emailId} className="sr-only">
            {isFr ? 'Adresse e-mail' : 'Email address'}
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isFr ? 'clinician@hospital.org' : 'clinician@hospital.org'}
            className="w-full flex-1 rounded border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-muted/70 focus:border-crimson focus:outline-none"
          />

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="cursor-pointer rounded bg-ink px-5 py-2.5 text-xs font-semibold tracking-wider text-paper uppercase transition-colors hover:bg-crimson disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
          >
            {status === 'submitting'
              ? isFr
                ? 'Envoi…'
                : 'Sending…'
              : isFr
                ? 'S’abonner'
                : 'Notify Me'}
          </button>
        </form>

        {message && (
          <p
            role={status === 'error' ? 'alert' : 'status'}
            className={`mt-2.5 text-xs font-medium ${
              status === 'error' ? 'text-crimson' : 'text-emerald-900'
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </section>
  );
}

export function EmailCapture(props: EmailCaptureProps) {
  return (
    <IslandErrorBoundary
      componentName="EmailCapture"
      fallbackText="Subscribe via /rss.xml for new case releases."
    >
      <EmailCaptureInner {...props} />
    </IslandErrorBoundary>
  );
}

export default EmailCapture;
