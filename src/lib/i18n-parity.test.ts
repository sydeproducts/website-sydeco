import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const LOCALES = ['en', 'fr', 'id'] as const;
const NAMESPACES = ['core', 'home', 'products', 'pages', 'commerce'] as const;

type Locale = (typeof LOCALES)[number];
type Namespace = (typeof NAMESPACES)[number];

/** Load and parse a locale message JSON file. */
function loadMessages(locale: Locale, namespace: Namespace): unknown {
  const filePath = resolve(__dirname, '../../messages', locale, `${namespace}.json`);
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

/** Recursively collect every leaf key path, including array element indices. */
function collectKeyPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    if (value.length === 0) return prefix ? [prefix] : [];
    return value.flatMap((item, index) => collectKeyPaths(item, `${prefix}[${index}]`));
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return prefix ? [prefix] : [];
    return entries.flatMap(([key, child]) =>
      collectKeyPaths(child, prefix ? `${prefix}.${key}` : key)
    );
  }

  return prefix ? [prefix] : [];
}

describe('i18n message key parity', () => {
  it.each(NAMESPACES)('keeps identical recursive key sets across en, fr, and id for %s.json', (namespace) => {
    const keysByLocale = Object.fromEntries(
      LOCALES.map((locale) => [
        locale,
        collectKeyPaths(loadMessages(locale, namespace)).sort(),
      ])
    ) as Record<Locale, string[]>;

    expect(keysByLocale.fr).toEqual(keysByLocale.en);
    expect(keysByLocale.id).toEqual(keysByLocale.en);
  });
});
