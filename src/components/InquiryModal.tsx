import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Loader2, LogIn, Mail, X } from 'lucide-react';
import type { ServiceOption } from './ServiceSelector';
import { SAGAR_PROFILE } from '../data/portfolioData';
import { useAuth } from '../contexts/AuthContext';
import { submitInquiryRecord } from '../lib/firestoreStore';

interface InquiryModalProps {
  isOpen: boolean;
  selectedServices: ServiceOption[];
  initialTopic?: string;
  onClose: () => void;
}

export function InquiryModal({
  isOpen,
  selectedServices,
  initialTopic = '',
  onClose,
}: InquiryModalProps) {
  const { user, signInWithGoogle, isSigningIn } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setSubmitError(null);
      setEmailSent(false);
      setSavedToCloud(false);
      if (user) {
        if (!name && user.displayName) setName(user.displayName);
        if (!email && user.email) setEmail(user.email);
      }
      if (initialTopic) {
        setMessage(`Interested in collaborating on something similar to ${initialTopic}.`);
      }
    }
  }, [isOpen, initialTopic, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SAGAR_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || submitting) return;

    setSubmitting(true);
    setSubmitError(null);
    setEmailSent(false);
    setSavedToCloud(false);

    let cloudOk = false;
    let emailOk = false;
    let failureMsg: string | null = null;

    if (user && user.emailVerified) {
      try {
        await submitInquiryRecord({
          uid: user.uid,
          name,
          email,
          topic: initialTopic,
          services: selectedServices,
          message: message || 'Portfolio contact request',
        });
        cloudOk = true;
      } catch (err) {
        failureMsg =
          err instanceof Error ? err.message : 'Unable to save inquiry to your account.';
      }
    }

    try {
      const res = await fetch('/api/contact/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic: initialTopic,
          services: selectedServices,
          message: message.trim() || 'Portfolio contact request',
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        failureMsg =
          data.error || 'Could not send email notification right now.';
      } else {
        emailOk = true;
      }
    } catch (err) {
      failureMsg =
        err instanceof Error ? err.message : 'Network error sending inquiry email.';
    }

    setSavedToCloud(cloudOk);
    setEmailSent(emailOk);

    if (emailOk || cloudOk) {
      if (!emailOk && failureMsg) {
        setSubmitError(failureMsg);
      }
      setSubmitted(true);
    } else {
      setSubmitError(
        failureMsg || 'Unable to send inquiry right now. Please copy Sagar’s email below.'
      );
    }

    setSubmitting(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Get in touch with Sagar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-[#EAECE9] p-6 sm:p-8 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F1F3F1]">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#738273]">
                  Sagar&reg; · {SAGAR_PROFILE.location}
                </p>
                <h3 className="text-2xl font-medium tracking-tight text-[#1C2E1E] mt-1">
                  Drop a message
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close inquiry dialog"
                className="w-9 h-9 rounded-full border border-[#EAECE9] flex items-center justify-center text-neutral-700 hover:bg-[#FAFBF9] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-10 flex flex-col items-center text-center gap-4">
                <div className="w-11 h-11 rounded-full bg-[#1C2E1E] text-white flex items-center justify-center">
                  {emailSent ? <Mail className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                </div>
                <h4 className="text-xl font-medium text-[#1C2E1E]">
                  {emailSent ? 'Email sent to Sagar' : 'Inquiry saved'}
                </h4>
                <p className="text-sm text-[#5A635A] max-w-sm leading-relaxed">
                  Thanks, {name}.{' '}
                  {emailSent
                    ? 'Your message has been delivered via EmailJS'
                    : 'Your message was saved'}
                  {savedToCloud && emailSent ? ' and backed up to your account' : ''}. You can also reach Sagar directly at{' '}
                  <span className="font-medium text-[#1C2E1E]">
                    {SAGAR_PROFILE.email}
                  </span>
                  .
                </p>
                {submitError && (
                  <p className="text-xs text-[#5A635A] bg-[#FAFBF9] border border-[#EAECE9] rounded-xl px-3 py-2 max-w-sm">
                    {submitError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 rounded-full bg-[#1C2E1E] text-white px-6 py-2.5 text-xs uppercase tracking-wider font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
                {selectedServices.length > 0 && (
                  <div className="rounded-2xl bg-[#FAFBF9] border border-[#EAECE9] px-4 py-3 text-xs text-[#1C2E1E]">
                    Focus selected:{' '}
                    <span className="font-medium">
                      {selectedServices.join(' · ')}
                    </span>
                  </div>
                )}

                {!user && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFBF9] border border-[#EAECE9] px-4 py-2.5 text-xs text-[#5A635A]">
                    <span>Sign in to save a copy to your account</span>
                    <button
                      type="button"
                      disabled={isSigningIn}
                      onClick={() => void signInWithGoogle()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2E1E] text-white px-3 py-1 text-[11px] uppercase tracking-wider font-medium cursor-pointer"
                    >
                      <LogIn className="w-3 h-3" />
                      <span>Google</span>
                    </button>
                  </div>
                )}

                <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-700">
                  <span>Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-xl border border-[#EAECE9] bg-[#FAFBF9] px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#1C2E1E] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-700">
                  <span>Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="rounded-xl border border-[#EAECE9] bg-[#FAFBF9] px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#1C2E1E] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-700">
                  <span>Message</span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Project idea, role, or collaboration..."
                    className="rounded-xl border border-[#EAECE9] bg-[#FAFBF9] px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#1C2E1E] focus:outline-none resize-none"
                  />
                </label>

                {submitError && (
                  <p role="alert" className="text-xs text-[#1C2E1E] bg-[#FAFBF9] border border-[#EAECE9] rounded-xl px-3 py-2">
                    {submitError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 text-xs text-[#5A635A] hover:text-[#1C2E1E] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#4D6D47]" />
                        <span>Copied {SAGAR_PROFILE.email}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{SAGAR_PROFILE.email}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1C2E1E] text-white px-7 py-3 text-xs uppercase tracking-wider font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Send message</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
