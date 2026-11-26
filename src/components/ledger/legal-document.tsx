import type { CSSProperties } from "react";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export interface LegalSubSection {
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalSection {
  number: string;
  title?: string;
  paragraphs: string[];
  bullets?: string[];
  afterBullets?: string[];
  subSections?: LegalSubSection[];
}

export function LegalDocument({
  title,
  lead,
  lastUpdated,
  sections,
  notice,
  contactEmail,
}: {
  title: string;
  lead: string;
  lastUpdated: string;
  sections: LegalSection[];
  notice?: { title: string; body: string };
  contactEmail?: { label: string; intro: string; email: string };
}) {
  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <div className="pt-10 pb-24">
            <h1 className="text-h2 text-sy-ink" data-reveal="">
              {title}
            </h1>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {lead}
            </p>
            <p className="mt-4 font-mono text-mono-data uppercase text-sy-muted">
              {lastUpdated}
            </p>

            <div className="mt-10 border-t border-sy-hairline">
              {sections.map((section) => (
                <section
                  key={`${section.number}-${section.title ?? ""}`}
                  className="grid grid-cols-1 gap-x-8 gap-y-3 border-b border-sy-hairline py-8 lg:grid-cols-[140px_1fr]"
                >
                  <p className="font-mono text-mono-data text-sy-muted">
                    {section.number}
                  </p>
                  <div className="max-w-[68ch] space-y-4">
                    {section.title && (
                      <h2 className="text-h3 text-sy-ink">{section.title}</h2>
                    )}
                    {section.paragraphs.map((paragraph, idx) => (
                      <p key={idx} className="text-body text-sy-ink">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {section.afterBullets?.map((paragraph, idx) => (
                      <p key={idx} className="text-body text-sy-ink">
                        {paragraph}
                      </p>
                    ))}
                    {section.subSections?.map((sub) => (
                      <div key={sub.number} className="space-y-3 pt-2">
                        <h3 className="text-title-s text-sy-ink">
                          <span className="mr-2 font-mono text-mono-data text-sy-muted">
                            {sub.number}
                          </span>
                          {sub.title}
                        </h3>
                        {sub.paragraphs.map((paragraph, idx) => (
                          <p key={idx} className="text-body text-sy-ink">
                            {paragraph}
                          </p>
                        ))}
                        {sub.bullets && sub.bullets.length > 0 && (
                          <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                            {sub.bullets.map((bullet, idx) => (
                              <li key={idx}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}

              {contactEmail && (
                <section className="grid grid-cols-1 gap-x-8 gap-y-3 border-b border-sy-hairline py-8 lg:grid-cols-[140px_1fr]">
                  <p className="font-mono text-mono-data uppercase text-sy-muted">
                    {contactEmail.label}
                  </p>
                  <div className="max-w-[68ch]">
                    <p className="text-body text-sy-ink">
                      {contactEmail.intro}{" "}
                      <a
                        href={`mailto:${contactEmail.email}`}
                        className={cn(
                          "font-mono text-mono-data text-sy-accent-text underline underline-offset-4 hover:text-sy-ink",
                          linkFocus
                        )}
                      >
                        {contactEmail.email}
                      </a>
                      .
                    </p>
                  </div>
                </section>
              )}
            </div>

            {notice && (
              <aside className="mt-10 max-w-[68ch] border-l-2 border-sy-accent bg-sy-wash p-6">
                <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
                  {notice.title}
                </p>
                <p className="mt-2 text-body text-sy-ink">{notice.body}</p>
              </aside>
            )}
          </div>
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
