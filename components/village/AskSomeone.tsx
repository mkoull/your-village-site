"use client";
import { useRef, useState, useEffect } from "react";
import { ideas } from "@/content/practical-help";
import { services } from "@/content/services";
import Image from "next/image";
import overTea from "@/mobile/assets/over-tea.jpg";
import Container from "@/components/ui/Container";

function Message({ slug }: { slug: string }) {
  // Keep edits while comparing needs on this screen only. Never persist or submit a draft.
  const [edits, setEdits] = useState<Record<string, string>>({});
  const message = edits[slug] ?? ideas[slug].ask;
  const [feedback, setFeedback] = useState({ slug, text: "" });
  const status = feedback.slug === slug ? feedback.text : "";
  const setStatus = (text: string) => setFeedback({ slug, text });
  const [shareable, setShareable] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    setShareable(typeof navigator.share === "function");
  }, []);
  async function send(share: boolean) {
    try {
      if (share) {
        await navigator.share({ text: message.trim() });
        setStatus("");
      } else {
        await navigator.clipboard.writeText(message.trim());
        setStatus("Copied. Paste it into a message when you’re ready.");
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      field.current?.focus();
      field.current?.select();
      setStatus(
        "Your message is selected. Choose Copy, then paste it into your chat.",
      );
    }
  }
  return (
    <div className="family-message">
      <label>
        Your message
        <textarea
          ref={field}
          value={message}
          autoComplete="off"
          maxLength={600}
          rows={5}
          onChange={(e) => {
            setEdits({ ...edits, [slug]: e.target.value });
            setStatus("");
          }}
        />
      </label>
      <div className="flex gap-4 flex-wrap items-center">
        <button
          type="button"
          disabled={!message.trim()}
          className="family-button"
          onClick={() => void send(false)}
        >
          Copy message
        </button>
        {shareable && (
          <button
            type="button"
            disabled={!message.trim()}
            className="family-link"
            onClick={() => void send(true)}
          >
            Share message
          </button>
        )}
      </div>
      <p role="status">
        {status ||
          "Only you decide who gets it. Village doesn’t save or send your message."}
      </p>
    </div>
  );
}
export default function AskSomeone({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="family-ask"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>Ask someone I know</summary>
      {open && <Message slug={slug} />}
    </details>
  );
}

export function AskSection({
  selected,
  select,
}: {
  selected: string;
  select: (slug: string) => void;
}) {
  return (
    <section className="family-invite" aria-labelledby="ask-heading">
      <Container>
        <div className="family-invite-grid">
          <div className="welcome-photo">
            <Image
              src={overTea}
              alt=""
              sizes="(min-width:1024px) 510px, 100vw"
            />
          </div>
          <div>
            <p id="ask" className="village-step-eyebrow scroll-mt-28">
              Ask a friend
            </p>
            <h2 id="ask-heading" className="font-heading text-h2">
              “Let me know <br />
              <em>how I can help.”</em>
            </h2>
            <p className="text-text-body mt-3 mb-5 leading-relaxed">
              Sometimes it’s hard to know what to say back. Borrow these words
              and make them yours.
            </p>
            <label className="family-choice">
              I’d love help with
              <select value={selected} onChange={(e) => select(e.target.value)}>
                {services.map((service) => (
                  <option key={service.slug} value={service.slug}>
                    {service.title}
                  </option>
                ))}
              </select>
            </label>
            <Message slug={selected} />
          </div>
        </div>
      </Container>
    </section>
  );
}
