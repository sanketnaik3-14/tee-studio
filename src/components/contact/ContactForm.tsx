"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";

const TOPICS = [
  "Sizing & Fit",
  "Order Status",
  "30-Day Print & Quality Guarantee",
  "General Question",
] as const;

type ContactTopic = (typeof TOPICS)[number];

export function ContactForm() {
  const baseId = React.useId();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [orderNumber, setOrderNumber] = React.useState("");
  const [topic, setTopic] = React.useState<ContactTopic>("Sizing & Fit");
  const [message, setMessage] = React.useState("");
  const [website, setWebsite] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          orderNumber,
          topic,
          message,
          website,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (!res.ok) {
        const firstFieldErr = payload.fieldErrors
          ? Object.values(payload.fieldErrors).flat().find(Boolean)
          : undefined;
        setErrorMessage(
          firstFieldErr ??
            payload.error ??
            "Unable to send message. Please check your entries."
        );
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setOrderNumber("");
      setTopic("Sizing & Fit");
      setMessage("");
      setWebsite("");
    } catch {
      setErrorMessage("Network error while sending message. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const orderId = `${baseId}-order`;
  const topicId = `${baseId}-topic`;
  const messageId = `${baseId}-message`;
  const websiteId = `${baseId}-website`;

  if (submitted) {
    return (
      <div className="rounded-sm border border-border bg-surface-card p-6 flex flex-col items-start gap-4">
        <div className="flex items-center gap-2 text-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-md uppercase">
            Message Sent
          </span>
        </div>
        <h2 className="font-headline text-headline-md text-on-surface">
          Thanks for reaching out
        </h2>
        <p className="font-body text-body-md text-on-surface-muted text-pretty">
          We received your message and will reply by email within one business
          day (Monday–Friday, US business hours).
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="rounded-sm border border-border bg-surface px-4 py-2.5 font-label text-label-md uppercase text-on-surface hover:border-primary transition-colors duration-state-change"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-border bg-surface-card p-6 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1 border-b border-border pb-3">
        <span className="font-label text-label-sm uppercase text-tertiary">
          Send a Message
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Studio Contact Form
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={nameId}
            className="font-body text-body-sm font-semibold text-on-surface"
          >
            Name *
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={emailId}
            className="font-body text-body-sm font-semibold text-on-surface"
          >
            Email *
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={topicId}
            className="font-body text-body-sm font-semibold text-on-surface"
          >
            Topic *
          </label>
          <select
            id={topicId}
            name="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value as ContactTopic)}
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={orderId}
            className="font-body text-body-sm text-on-surface-muted"
          >
            Order Number (optional)
          </label>
          <input
            id={orderId}
            name="orderNumber"
            type="text"
            maxLength={50}
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="FP-1042"
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={messageId}
          className="font-body text-body-sm font-semibold text-on-surface"
        >
          Message *
        </label>
        <textarea
          id={messageId}
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our studio team help?"
          className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
        />
      </div>

      {/* Accessible Honeypot */}
      <div className="sr-only">
        <label htmlFor={websiteId}>Leave this field blank</label>
        <input
          id={websiteId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-sm border border-error bg-surface-alt px-3 py-2 font-body text-body-sm text-error"
        >
          {errorMessage}
        </p>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
