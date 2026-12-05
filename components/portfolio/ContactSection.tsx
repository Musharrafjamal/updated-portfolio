"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  Github,
  Instagram,
  Inbox,
  Linkedin,
  Loader2,
  MailOpen,
  Send,
  Twitter,
} from "lucide-react";
import { sendEmail, type EmailFailureCode } from "@/app/actions/send-email";
import { Postage } from "./ContactArt";
import { useEnvelope, type MailStatus } from "./useEnvelope";
import "./contact.css";

const emailAddress = "musharrafjamal08@gmail.com";
const socialLinks = [
  {
    label: "LinkedIn",
    Icon: Linkedin,
    href: "https://linkedin.com/in/musharrafjamal8",
  },
  { label: "GitHub", Icon: Github, href: "https://github.com/musharrafjamal" },
  {
    label: "X / Twitter",
    Icon: Twitter,
    href: "https://x.com/musharrafJamal8",
  },
  {
    label: "Instagram",
    Icon: Instagram,
    href: "https://www.instagram.com/musharraf_codeverse",
  },
];

type FieldErrors = { email?: string; message?: string };

export default function ContactSection() {
  const [formData, setFormData] = useState({ email: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<MailStatus>("idle");
  const [responseMessage, setResponseMessage] = useState("");
  const [errorCode, setErrorCode] = useState<EmailFailureCode | null>(null);
  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "unavailable"
  >("idle");
  const [slowSubmission, setSlowSubmission] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const busy = status === "sending" || status === "accepted";
  const receiptRef = useRef<HTMLButtonElement>(null);
  const stage = useEnvelope(status, () => {
    setStatus("success");
    setFormData({ email: "", message: "" });
  });
  useEffect(() => {
    if (status === "success")
      receiptRef.current?.focus({ preventScroll: true });
  }, [status]);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSlowSubmission(false);
    if (status !== "sending") return;
    const timeout = setTimeout(() => setSlowSubmission(true), 8000);
    return () => clearTimeout(timeout);
  }, [status]);

  useEffect(
    () => () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    },
    [],
  );

  async function copyEmail() {
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("unavailable");
    }
    copyTimeoutRef.current = setTimeout(() => setCopyStatus("idle"), 2500);
  }

  function updateField(field: keyof typeof formData, value: string) {
    setFormData((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    if (status === "error" || status === "success") {
      setStatus("idle");
      setResponseMessage("");
      setErrorCode(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || status === "success") return;

    const email = formData.email.trim();
    const message = formData.message.trim();
    const nextErrors: FieldErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (message.length < 10 || message.length > 5000) {
      nextErrors.message = "Use between 10 and 5,000 characters.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      (nextErrors.email ? emailRef : messageRef).current?.focus();
      return;
    }

    if (!navigator.onLine) {
      setStatus("error");
      setErrorCode("DELIVERY_FAILED");
      setResponseMessage(
        "You’re offline. Your message is kept here—try again when connected.",
      );
      return;
    }

    setStatus("sending");
    setResponseMessage("");
    setErrorCode(null);
    try {
      const result = await sendEmail({ email, message });
      if (result.success) {
        setStatus("accepted");
      } else {
        setStatus("error");
        setResponseMessage(result.message);
        setErrorCode(result.code);
      }
    } catch {
      setStatus("error");
      setErrorCode("DELIVERY_FAILED");
      setResponseMessage(
        "Message couldn’t be sent. Retry or email me directly.",
      );
    }
  }

  const address = (
    <div className="contact-email-group">
      <span className="contact-small-label">Deliver to</span>
      <em className="recipient">Musharraf Jamal</em>
      <div className="contact-email-row">
        <a
          href={`mailto:${emailAddress}`}
          className="contact-email-link text-link"
        >
          <span className="text-link-label">{emailAddress}</span>
        </a>
        <button
          type="button"
          className="contact-copy-button"
          onClick={copyEmail}
          aria-label={
            copyStatus === "copied"
              ? "Email address copied"
              : "Copy email address"
          }
          title={copyStatus === "copied" ? "Copied!" : "Copy email address"}
        >
          {copyStatus === "copied" ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
        </button>
      </div>
      <span className="contact-copy-status" aria-live="polite">
        {copyStatus === "copied"
          ? "Copied to clipboard."
          : copyStatus === "unavailable"
            ? "Select the email address to copy it."
            : ""}
      </span>
    </div>
  );

  return (
    <section
      id="contact"
      data-delivery={status}
      tabIndex={-1}
      className="portfolio-contact"
      aria-labelledby="contact-heading"
    >
      <div className="contact-shell">
        <header className="compose-heading">
          <span className="eyebrow">04 / Contact</span>
          <h2 id="contact-heading">
            Drop me <em>a line.</em>
          </h2>
        </header>
        <div className="postcard-envelope" ref={stage}>
          <div className="mail-piece">
            <div className="mail-layer mail-back" aria-hidden="true" />
            <div className="mail-layer mail-pocket" aria-hidden="true">
              <span />
            </div>
            <div className="mail-layer mail-lid" aria-hidden="true">
              <div className="mail-flap">
                <span className="mail-seal">✳</span>
              </div>
            </div>
            <div id="contact-form-panel" className="contact-form-panel">
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-label="Send Musharraf a message"
                aria-busy={busy}
              >
                <fieldset disabled={busy} className="contact-form-fields">
                  <div className="contact-field contact-email-field">
                    <label htmlFor="contact-email">
                      Your email <span>*</span>
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      maxLength={254}
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="contact-field-error"
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div className="contact-field contact-message-field">
                    <label htmlFor="contact-message">
                      Message <span>*</span>
                    </label>
                    <textarea
                      ref={messageRef}
                      id="contact-message"
                      name="message"
                      rows={4}
                      placeholder="Tell me about your project…"
                      value={formData.message}
                      onChange={(event) =>
                        updateField("message", event.target.value)
                      }
                      maxLength={5000}
                      minLength={10}
                      required
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                    />
                    <div className="contact-message-meta">
                      {errors.message ? (
                        <p
                          id="contact-message-error"
                          className="contact-field-error"
                          role="alert"
                        >
                          {errors.message}
                        </p>
                      ) : null}
                      <span aria-hidden="true">
                        {formData.message.length.toLocaleString()} / 5,000
                      </span>
                    </div>
                  </div>
                  <div className="postcard-address">
                    <Postage />
                    {address}
                  </div>
                  <div className="contact-submit-row">
                    <button type="submit" className="contact-submit-button">
                      <span>{busy ? "Sending message" : "Send message"}</span>
                      {busy ? (
                        <Loader2
                          size={19}
                          className="contact-loading-icon"
                          aria-hidden="true"
                        />
                      ) : (
                        <Send size={20} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </fieldset>
                {status === "error" && (
                  <div className="contact-delivery-error">
                    <p className="contact-response-error" role="alert">
                      {responseMessage}
                    </p>
                    {(errorCode === "NOT_CONFIGURED" ||
                      errorCode === "DELIVERY_FAILED") && (
                      <div className="contact-delivery-fallback">
                        <a
                          className="text-link"
                          href={`mailto:${emailAddress}?subject=${encodeURIComponent("Portfolio message")}&body=${encodeURIComponent(`Reply email: ${formData.email}\n\n${formData.message}`)}`}
                        >
                          <span className="text-link-label">
                            Open email draft
                          </span>
                          <MailOpen size={15} aria-hidden="true" />
                        </a>
                        <a
                          className="text-link"
                          href={`mailto:${emailAddress}`}
                        >
                          <span className="text-link-label">
                            {emailAddress}
                          </span>
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
          <div className="mail-destination" aria-hidden="true">
            <Inbox strokeWidth={1.5} />
            <em>Musharraf Jamal</em>
          </div>
          <div className="mail-feedback" role="status" aria-live="polite">
            {busy && (
              <p className="mail-progress">
                {status === "accepted"
                  ? "Sending to Musharraf…"
                  : slowSubmission
                    ? "Still sending. Please keep this tab open."
                    : "Sending your message…"}
              </p>
            )}
            {status === "success" && (
              <div className="mail-receipt">
                <span className="contact-success-icon">
                  <Check aria-hidden="true" />
                </span>
                <h3>
                  Sent to <em>Musharraf.</em>
                </h3>
                <p>I’ll get back to you by email.</p>
                <button
                  type="button"
                  ref={receiptRef}
                  onClick={() => setStatus("idle")}
                >
                  Write another message
                </button>
              </div>
            )}
          </div>
        </div>

        <footer className="contact-footer" data-reveal>
          <div className="contact-signature">
            <span className="contact-signature-name">
              Musharraf Jamal<span aria-hidden="true">✳</span>
            </span>
            <span>FULL-STACK ENGINEERING / AI / DESIGN</span>
          </div>
          <nav className="contact-socials" aria-label="Social profiles">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                className="text-link"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.label} (opens in a new tab)`}
              >
                <social.Icon size={15} aria-hidden="true" />
                <span className="text-link-label">{social.label}</span>
              </a>
            ))}
          </nav>
          <span className="contact-copyright">
            © {new Date().getFullYear()}
          </span>
        </footer>
      </div>
    </section>
  );
}
