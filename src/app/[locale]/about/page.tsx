import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";

type Milestone = {
  year: string;
  event: string;
  label: string;
};

type Leader = {
  name: string;
  role: string;
};

export default function AboutPage() {
  const t = useTranslations("aboutPage");
  const milestones = t.raw("milestones") as Milestone[];
  const leadership = t.raw("leadership") as Leader[];

  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <div className="pt-10 pb-24">
            <h1 className="text-h2 text-sy-ink" data-reveal="">
              {t("h2")}
            </h1>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("lead")}
            </p>

            {/* Milestone ledger */}
            <ol className="mt-10 border-t border-sy-hairline">
              {milestones.map((item, index) => (
                <li
                  key={`${item.year}-${item.event}`}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule grid grid-cols-1 items-baseline gap-x-6 gap-y-2 py-4 min-[768px]:grid-cols-[180px_1fr_auto] min-[768px]:items-center min-[768px]:py-5"
                >
                  <span className="w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-label uppercase text-sy-ink">
                    {item.year}
                  </span>
                  <span className="text-body-s text-sy-ink">{item.event}</span>
                  <span className="w-fit rounded-chip bg-sy-wash px-2 py-1 font-mono text-mono-chip uppercase text-sy-accent-text min-[768px]:justify-self-end">
                    {item.label}
                  </span>
                </li>
              ))}
            </ol>

            {/* Leadership block */}
            <div
              className="mt-16 border-t border-sy-hairline pt-8"
              data-reveal=""
              style={{ "--sd": "400ms" } as CSSProperties}
            >
              <h2 className="font-mono text-mono-caps uppercase text-sy-muted">
                {t("leadershipHead")}
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 min-[768px]:grid-cols-2">
                {leadership.map((leader) => (
                  <div key={leader.name}>
                    <p className="text-title text-sy-ink">{leader.name}</p>
                    <p className="mt-1.5 text-body-s text-sy-muted">{leader.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
