import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

const loadLocaleMessages = async (locale: string) => {
    const [core, home, products, pages, commerce] = await Promise.all([
        import(`../../messages/${locale}/core.json`),
        import(`../../messages/${locale}/home.json`),
        import(`../../messages/${locale}/products.json`),
        import(`../../messages/${locale}/pages.json`),
        import(`../../messages/${locale}/commerce.json`),
    ]);
    return {
        ...core.default,
        ...home.default,
        ...products.default,
        ...pages.default,
        ...commerce.default,
    };
};

export default getRequestConfig(async ({ requestLocale }) => {
    // Typically corresponds to the `[locale]` segment
    const requested = await requestLocale;
    const locale = hasLocale(routing.locales, requested)
        ? requested
        : routing.defaultLocale;

    return {
        locale,
        messages: await loadLocaleMessages(locale),
    };
});