"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import GatedDownload from "@/components/downloads/GatedDownload";
import { isPdf } from "@/lib/downloads/isDownloadable";

interface GetByEmailProps {
  /** The PDF the visitor asked for (a /media/ path or a WordPress media URL). */
  file: string;
  /** Document name shown in the form. Taken from the file name when not given. */
  title?: string;
  className?: string;
  children?: ReactNode;
}

type State =
  | { step: "form" }
  | { step: "sending" }
  | { step: "sent" }
  | { step: "link"; url: string }
  | { step: "error"; message: string };

function titleFromFile(file: string) {
  const name = decodeURIComponent(file.split("?")[0].split("/").pop() ?? "Document");
  return name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim() || "Document";
}

/**
 * "Get it on your email": a button that opens a short form. The visitor gives
 * an email address and consent, and the document is sent to that address.
 * Links that are not PDFs keep the behaviour of GatedDownload.
 */
export default function GetByEmail(props: GetByEmailProps) {
  if (!isPdf(props.file)) {
    return (
      <GatedDownload href={props.file} documentTitle={props.title} className={props.className}>
        {props.children}
      </GatedDownload>
    );
  }
  return <GetPdfByEmail {...props} />;
}

/** The same events GatedDownload sends, so download conversions keep counting. */
function trackLead(title: string, url: string) {
  const analyticsWindow = window as Window & {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  };
  analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? [];
  analyticsWindow.dataLayer.push({ event: "bvk_download_lead", document_title: title, document_url: url });
  analyticsWindow.dataLayer.push({ event: "generate_lead", lead_type: "download" });
  analyticsWindow.gtag?.("event", "generate_lead", { lead_type: "download", document_title: title });
}

function GetPdfByEmail({ file, title, className, children }: GetByEmailProps) {
  const fieldId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State>({ step: "form" });
  const name = title || titleFromFile(file);

  function open() {
    setState({ step: "form" });
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const campaign = new URLSearchParams(window.location.search);
    setState({ step: "sending" });
    try {
      const response = await fetch("/api/download-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          consent: data.get("consent") === "on",
          website: String(data.get("website") ?? ""),
          title: name,
          file,
          page: window.location.pathname,
          utmSource: campaign.get("utm_source") ?? "",
          utmMedium: campaign.get("utm_medium") ?? "",
          utmCampaign: campaign.get("utm_campaign") ?? "",
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        setState({ step: "error", message: result.error || "Something went wrong. Please try again." });
        return;
      }
      trackLead(name, file);
      setState(result.delivered ? { step: "sent" } : { step: "link", url: result.fallbackUrl });
    } catch {
      setState({ step: "error", message: "Something went wrong. Please try again." });
    }
  }

  const busy = state.step === "sending";

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {children ?? "Get it on your email"}
      </button>

      <dialog
        ref={dialog}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
        className="m-auto w-[min(92vw,26rem)] rounded-lg border border-hairline bg-surface p-0 text-left text-ink shadow-2xl backdrop:bg-ink/60"
      >
        <div className="p-6">
          <p className="eyebrow text-brand-deep">Get it on your email</p>
          <h2 className="pt-2 font-display text-lg leading-snug text-ink">{name}</h2>

          {state.step === "sent" && (
            <div className="pt-4 text-sm leading-relaxed text-grey" role="status">
              <p>Thank you. We have emailed the document to you. If it does not arrive in a few minutes, please check your spam folder.</p>
            </div>
          )}

          {state.step === "link" && (
            <div className="pt-4 text-sm leading-relaxed text-grey" role="status">
              <p>Thank you. Your request is recorded. You can open the document here:</p>
              <a
                href={state.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-green mt-4 inline-flex w-fit"
              >
                Open the document
              </a>
            </div>
          )}

          {(state.step === "form" || state.step === "sending" || state.step === "error") && (
            <form onSubmit={submit} className="pt-4">
              <label className="block text-sm font-medium text-ink" htmlFor={`${fieldId}-email`}>
                Email address
              </label>
              <input
                id={`${fieldId}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                className="mt-1.5 w-full rounded-md border border-hairline bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-deep"
              />

              {/* Honeypot: hidden from people, filled in by bots. */}
              <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                <label htmlFor={`${fieldId}-website`}>Website</label>
                <input id={`${fieldId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <label className="mt-4 flex items-start gap-2.5 text-xs leading-relaxed text-grey">
                <input name="consent" type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-brand-deep)]" />
                <span>
                  I agree that BVK Hydrotech may store my email address and contact me about this request, as set out in the{" "}
                  <Link href="/privacy-policy" className="underline" target="_blank">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {state.step === "error" && (
                <p className="mt-3 text-sm text-red-700" role="alert">
                  {state.message}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={busy} className="btn btn-green disabled:opacity-60">
                  {busy ? "Sending…" : "Send it to me"}
                </button>
                <button type="button" onClick={close} className="text-sm font-medium text-grey underline">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {(state.step === "sent" || state.step === "link") && (
            <button type="button" onClick={close} className="mt-5 text-sm font-medium text-grey underline">
              Close
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
