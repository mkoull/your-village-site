"use client";
import { useRef, useState, useEffect } from "react";
import { ideas } from "@/content/practical-help";
import { services } from "@/content/services";
import { useVillage } from "./VillageProvider";
import Container from "@/components/ui/Container";

function Message({ slug }: { slug: string }) {
  const [message, setMessage] = useState(ideas[slug].ask);
  const [status, setStatus] = useState("");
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
        Make it sound like you
        <textarea
          ref={field}
          value={message}
          autoComplete="off"
          maxLength={600}
          rows={5}
          onChange={(e) => {
            setMessage(e.target.value);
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
          "Only the message goes with you. Village doesn’t save or send it."}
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

export function AskSection() {
  const { draft } = useVillage();
  const [choice, setChoice] = useState("");
  const selected = choice || draft.needs.at(-1) || "food";
  return (
    <section className="family-invite" id="ask">
      <Container>
        <div className="family-invite-grid">
          <div>
            <p className="village-step-eyebrow">
              For the people in your corner
            </p>
            <h2 className="font-heading text-h2">
              “Let me know <br /> <em>how I can help.”</em>
            </h2>
            <p className="text-text-body mt-4 mb-6 leading-relaxed max-w-md">
              Sometimes the hardest part is knowing what to say back. Pick one
              thing that would help and borrow our words.
            </p>
            <label className="family-choice">
              I’d love help with
              <select
                value={selected}
                onChange={(e) => setChoice(e.target.value)}
              >
                {services.map((service) => (
                  <option key={service.slug} value={service.slug}>
                    {service.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div onFocus={() => setChoice(selected)}>
            <Message key={selected} slug={selected} />
          </div>
        </div>
      </Container>
    </section>
  );
}
