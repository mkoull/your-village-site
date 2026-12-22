"use client";

import { useState } from "react";
import Hero from "./Hero";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ArrowUpRight from "@/components/ui/ArrowUpRight";
import { AskSection } from "@/components/village/AskSomeone";
import { useVillage } from "@/components/village/VillageProvider";
import { services } from "@/content/services";
import { ideas } from "@/content/practical-help";
import { existingSupport } from "@/content/existing-support";

export default function ServicesPreview() {
  const { draft, setNeed, ready } = useVillage();
  // Browsing is separate from saving. A new map choice takes precedence.
  const [preview, setPreview] = useState<{ needs: string[]; slug: string }>();
  const current =
    preview?.needs === draft.needs ? preview.slug : draft.needs.at(-1);
  const service = services.find((item) => item.slug === current) ?? services[0];
  const { slug } = service;
  const saved = draft.needs.includes(slug);
  const select = (slug: string) => setPreview({ needs: draft.needs, slug });
  const idea = ideas[slug];
  return (
    <>
      <Hero onShowChoices={() => setPreview(undefined)} />
      <section
        id="explore-support"
        className="welcome-options"
        aria-labelledby="options-title"
      >
        <Container>
          <div className="welcome-section-title">
            <div>
              <p className="village-step-eyebrow">Where to start</p>
              <h2 id="options-title" className="text-h2 font-heading">
                One thing <em className="text-text-sage">off your plate.</em>
              </h2>
            </div>
            <Link className="hero-browse-link" href="/services">
              Browse all services →
            </Link>
          </div>
          <div
            className="welcome-picker"
            role="group"
            aria-label="Preview support without saving"
          >
            {services.map((item) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={item.slug === slug}
                aria-controls="support-preview"
                onClick={() => select(item.slug)}
              >
                <span
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: item.icon }}
                />
                {item.shortTitle}
              </button>
            ))}
          </div>
          <div className="welcome-result" id="support-preview">
            <div>
              <h3
                aria-live="polite"
                aria-atomic="true"
                className="font-heading"
              >
                {idea.prompt}
              </h3>
              <p>{idea.summary}</p>
              <div className="welcome-save">
                {saved ? (
                  <Link href="/my-village" className="family-button">
                    Open my village →
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => setNeed(slug, true)}
                    className="family-button"
                  >
                    Save to my village <span aria-hidden="true">+</span>
                  </button>
                )}
                <Link className="hero-browse-link" href={`/services/${slug}`}>
                  More details
                </Link>
              </div>
            </div>
            <div>
              {existingSupport
                .filter((p) => p.serviceSlug === slug)
                .map((p) => (
                  <a
                    key={p.href}
                    className="welcome-row"
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>
                      <strong>{p.action}</strong>
                      <small>{p.name}</small>
                    </span>
                    <ArrowUpRight />
                    <span className="sr-only"> (opens a new tab)</span>
                  </a>
                ))}
              <a className="welcome-row" href="#ask">
                <span>
                  <strong>{idea.request}</strong>
                  <small>Start with a message you can edit</small>
                </span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <p className="welcome-note">
            Services are independent. Check availability and costs directly on
            their websites.
          </p>
        </Container>
      </section>
      <AskSection selected={slug} select={select} />
    </>
  );
}
