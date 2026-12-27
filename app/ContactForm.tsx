"use client";

import { FormEvent, KeyboardEvent, useRef, useState } from "react";
import { contactFormEndpoint, prepareContactSubmission, submitContactForm } from "./contact-form-submit.mjs";

type FormStatus = "idle" | "sending" | "success" | "error";
type ContactField = "name" | "email" | "message";

const missingFieldMessage: Record<ContactField, string> = {
  name: "Please enter your name.",
  email: "Please enter your email address.",
  message: "Please enter a message.",
};

const scopePresets = ["Paid Test Edit", "YouTube", "Shorts & Reels", "Podcast", "Brand & 2D Motion", "Monthly Retainer"] as const;

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [invalidField, setInvalidField] = useState<ContactField | null>(null);
  const [sentEmail, setSentEmail] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const submittingRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const sending = status === "sending";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const form = event.currentTarget;
    const submission = prepareContactSubmission(new FormData(form));
    if (submission.missingField) {
      setStatus("idle");
      setInvalidField(submission.missingField);
      const field = form.elements.namedItem(submission.missingField);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    setInvalidField(null);
    submittingRef.current = true;
    setStatus("sending");

    const submittedEmail = String(submission.data.get("email") ?? "").trim();
    if (selectedScopes.length) {
      submission.data.set("message", `[Interested in: ${selectedScopes.join(", ")}]\n\n${String(submission.data.get("message") ?? "")}`);
    }

    try {
      await submitContactForm(submission.data);
      form.reset();
      setSelectedScopes([]);
      setSentEmail(submittedEmail);
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setInvalidField(null);
    setSelectedScopes([]);
    setSentEmail("");
    window.requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.key !== "Enter" || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    if (submittingRef.current) return;
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form className="contact-form" action={contactFormEndpoint} method="POST" onSubmit={handleSubmit} aria-busy={sending} onInput={(event) => {
      if (invalidField && event.target === event.currentTarget.elements.namedItem(invalidField)) setInvalidField(null);
    }}>
      {status === "success" ? (
        <div className="contact-sent-card is-success" role="status" aria-live="polite" aria-atomic="true">
          <span className="contact-sent-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5.5 12.8 9.8 17l8.7-9.5" />
            </svg>
          </span>
          <h3 className="contact-sent-title">Thanks, I got your message.</h3>
          <div className="contact-sent-meta">
            {sentEmail ? (
              <>
                <span>Replying to <strong>{sentEmail}</strong></span>
                <span className="contact-sent-sep" aria-hidden="true" />
              </>
            ) : null}
            <span className="contact-sent-sla">Within 6 hours</span>
          </div>
          <button type="button" className="contact-sent-again" onClick={handleReset}>Send another message</button>
        </div>
      ) : (
        <>
          <div className="contact-form-row">
            <label>
              <span className="contact-field-label">Name</span>
              <input ref={nameInputRef} type="text" name="name" autoComplete="name" placeholder="Full name" maxLength={120} required disabled={sending} aria-invalid={invalidField === "name" || undefined} aria-describedby={invalidField === "name" ? "contact-input-error" : undefined} />
            </label>
            <label>
              <span className="contact-field-label">Email</span>
              <input type="email" name="email" autoComplete="email" placeholder="Work email" maxLength={254} required disabled={sending} aria-invalid={invalidField === "email" || undefined} aria-describedby={invalidField === "email" ? "contact-input-error" : undefined} />
            </label>
          </div>

          <div className="contact-scope-group" role="group" aria-label="Optional project format">
            <span className="contact-field-label">What are you looking to edit? <span className="plan-field__opt">(optional)</span></span>
            <div className="contact-scope-chips">
              {scopePresets.map((preset) => {
                const active = selectedScopes.includes(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    className="contact-scope-chip"
                    aria-pressed={active}
                    disabled={sending}
                    onClick={() => setSelectedScopes((curr) => active ? curr.filter((x) => x !== preset) : [...curr, preset])}
                  >
                    <span className="contact-scope-chip__mark" aria-hidden="true">{active ? "✓" : "+"}</span>
                    <span>{preset}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="contact-form-message">
            <span className="contact-field-label">Project details</span>
            <textarea name="message" placeholder="Project scope, deliverable format, timeline, and links to footage or references." rows={5} maxLength={4000} required disabled={sending} onKeyDown={handleKeyDown} aria-invalid={invalidField === "message" || undefined} aria-describedby={invalidField === "message" ? "contact-input-error" : undefined} />
          </label>

          <label className="contact-honeypot" aria-hidden="true">
            <span>Leave this field empty</span>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
          </label>

          <div className="contact-form-actions">
            <button className="contact-submit" type="submit" disabled={sending}>
              {sending ? (
                <span className="contact-submit-sending">
                  <i className="contact-submit-spinner" aria-hidden="true" />
                  <span>Sending…</span>
                </span>
              ) : "Send message"}
            </button>
            <div className="contact-form-meta">
              <p className="contact-form-sla">
                <i className="contact-form-sla__dot" aria-hidden="true" />
                <span>Replies within 6 hours</span>
              </p>
              <p className="contact-form-hint"><kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Enter</kbd> to send</p>
            </div>
          </div>

          <div className="contact-form-status" aria-live="polite" aria-atomic="true">
            {invalidField ? <p id="contact-input-error" className="is-error">{missingFieldMessage[invalidField]}</p> : null}
            {status === "error" ? (
              <p className="is-error">Something went wrong. Please try again or email me directly. <a href="mailto:work@sarthakeai.com">work@sarthakeai.com</a></p>
            ) : null}
          </div>
        </>
      )}
    </form>
  );
}
