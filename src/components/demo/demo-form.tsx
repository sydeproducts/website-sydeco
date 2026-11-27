"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProductBySlug } from "@/data/products";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type FieldName = "name" | "email" | "organisation" | "message";
type FormValues = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  organisation: "",
  message: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TEXT_FIELDS: {
  name: Exclude<FieldName, "message">;
  type: "text" | "email";
  autoComplete: string;
}[] = [
  { name: "name", type: "text", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "organisation", type: "text", autoComplete: "organization" },
];

function resolveSelectedProduct(slug: string | null): string | null {
  if (!slug) return null;
  if (slug === "mini-fw-ai") return "MiniFW-AI";
  return getProductBySlug(slug)?.name ?? null;
}

export function DemoForm() {
  const t = useTranslations("demoPage");
  const searchParams = useSearchParams();
  const selectedProduct = resolveSelectedProduct(searchParams.get("product"));
  const [values, setValues] = useState<FormValues>(() => ({
    ...EMPTY_VALUES,
    message: selectedProduct
      ? t("fields.message.prefill", { productName: selectedProduct })
      : "",
  }));
  const [website, setWebsite] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const loadToken = useCallback(async () => {
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (typeof json?.csrfToken === "string") setCsrfToken(json.csrfToken);
    } catch {
      // CSRF token is optional in the API fallback path; surface errors on submit.
    }
  }, []);

  useEffect(() => {
    loadToken();
  }, [loadToken]);

  const updateField = (field: FieldName, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const organisation = values.organisation.trim();
    const message = values.message.trim();

    if (name.length < 2 || name.length > 100) next.name = t("errors.name");
    if (!EMAIL_RE.test(email)) next.email = t("errors.email");
    if (organisation.length < 2 || organisation.length > 180) {
      next.organisation = t("errors.organisation");
    }
    if (message.length < 10 || message.length > 5000) next.message = t("errors.message");
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validation = validate();
    const firstInvalid = Object.keys(validation)[0];
    if (firstInvalid) {
      const field = event.currentTarget.elements.namedItem(firstInvalid);
      // Commit the error description before focus reaches the field.
      flushSync(() => setErrors(validation));
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: `Demo request — ${values.organisation.trim()}`,
          message: values.message.trim(),
          website,
          ...(csrfToken ? { csrfToken } : {}),
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        setValues(EMPTY_VALUES);
        setErrors({});
        await loadToken();
        return;
      }

      const json = await res.json().catch(() => null);
      if (res.status === 403) {
        await loadToken();
        setFormError(t("errors.expired"));
      } else if (res.status === 429) {
        setFormError(t("errors.rateLimit"));
      } else {
        setFormError(json?.error || t("errors.server"));
      }
    } catch {
      setFormError(t("errors.network"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-12 pt-10 pb-24 lg:grid-cols-[44%_56%]">
      <div className="max-w-[460px]">
        <h1 className="text-h2 text-sy-ink" data-enter="1">
          {t("h2")}
        </h1>
        <p className="mt-4 text-lead-s text-sy-muted" data-enter="2">
          {t("lead")}
        </p>
        <section className="mt-10" data-enter="3" aria-labelledby="demo-next">
          <h2 id="demo-next" className="text-h3 text-sy-ink">
            {t("next.title")}
          </h2>
          <ol className="mt-4 border-t border-sy-hairline">
            {(["1", "2", "3"] as const).map((n) => (
              <li
                key={n}
                className="grid grid-cols-[2rem_1fr] gap-3 border-b border-sy-hairline py-4"
              >
                <span className="font-mono text-mono-data text-sy-muted">{n}</span>
                <span className="text-body-s text-sy-ink">{t(`next.step${n}`)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-body-xs text-sy-muted">
            {t("privacy.text")}{" "}
            <Link
              href="/privacy-policy"
              className={cn("text-sy-accent-text underline underline-offset-4", linkFocus)}
            >
              {t("privacy.link")}
            </Link>
          </p>
        </section>
        <p className="mt-8 text-body-s text-sy-muted" data-enter="3">
          {t("preferEmail")}{" "}
          <a
            href="mailto:support@sydeco.co.id"
            className={cn(
              "group inline-flex items-center gap-1.5 font-mono text-mono-data text-sy-accent-text hover:underline underline-offset-4",
              linkFocus
            )}
          >
            support@sydeco.co.id
            <ArrowRight
              aria-hidden
              className="size-4 text-sy-accent transition-transform group-hover:translate-x-0.5"
            />
          </a>
        </p>
      </div>

      <div className="max-w-[588px]">
        {selectedProduct && !submitted && (
          <p className="mb-6 flex items-center gap-3 border border-sy-hairline px-3 py-2 text-body-s text-sy-ink">
            <span className="font-mono text-mono-caps uppercase text-sy-muted">
              {t("productLabel")}
            </span>
            <span className="font-medium">{selectedProduct}</span>
          </p>
        )}
        {submitted ? (
          <div className="border border-sy-hairline bg-sy-paper p-8">
            <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
              {t("successLabel")}
            </p>
            <h2 className="mt-3 text-h3 text-sy-ink">{t("successTitle")}</h2>
            <p className="mt-3 text-body text-sy-muted">{t("successBody")}</p>
            <div className="mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubmitted(false)}
              >
                {t("sendAnother")}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="demo-website">Website</label>
              <input
                id="demo-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="border-2 border-sy-danger bg-sy-paper p-4 text-body-s text-sy-danger"
              >
                {formError}
              </div>
            )}

            {TEXT_FIELDS.map(({ name, type, autoComplete }) => {
              const id = `demo-${name}`;
              const error = errors[name];
              return (
                <div key={name}>
                  <label htmlFor={id} className="block text-label text-sy-ink">
                    {t(`fields.${name}.label`)}
                  </label>
                  <Input
                    id={id}
                    name={name}
                    type={type}
                    autoComplete={autoComplete}
                    required
                    placeholder={t(`fields.${name}.placeholder`)}
                    value={values[name]}
                    onChange={(e) => updateField(name, e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="mt-2"
                  />
                  {error && (
                    <p id={`${id}-error`} className="mt-1.5 text-body-xs text-sy-danger">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}

            <div>
              <label htmlFor="demo-message" className="block text-label text-sy-ink">
                {t("fields.message.label")}
              </label>
              <textarea
                id="demo-message"
                name="message"
                rows={4}
                required
                placeholder={t("fields.message.placeholder")}
                value={values.message}
                onChange={(e) => updateField("message", e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "demo-message-error" : undefined}
                className="mt-2 w-full rounded-control border border-sy-control-line bg-sy-paper px-3 py-2.5 text-body text-sy-ink placeholder:text-sy-muted outline-none focus-visible:border-2 focus-visible:border-sy-accent aria-invalid:border-2 aria-invalid:border-sy-danger"
              />
              {errors.message && (
                <p
                  id="demo-message-error"
                  className="mt-1.5 text-body-xs text-sy-danger"
                >
                  {errors.message}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? t("submitting") : t("submit")}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
