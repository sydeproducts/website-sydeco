// CTA Button Configuration
// This file allows easy management of CTA buttons across the application

export interface CTAConfig {
  text: string;
  url: string;
  type: 'external' | 'internal' | 'anchor';
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  icon?: string;
}

export interface CTAConfigRaw {
  text: string;
  url: string;
  type: 'external' | 'internal' | 'anchor';
  variant: 'primary' | 'secondary' | 'outline';
  size: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  icon?: string;
}

export const ctaConfigs: Record<string, Record<string, CTAConfigRaw>> = {
  // Hero Section CTAs
  hero: {
    primary: {
      text: 'hero.ctaButtons.primary.text',
      url: 'hero.ctaButtons.primary.url',
      type: 'hero.ctaButtons.primary.type' as 'external' | 'internal' | 'anchor',
      variant: 'primary' as const,
      size: 'lg' as const,
    },
    secondary: {
      text: 'hero.ctaButtons.secondary.text',
      url: 'hero.ctaButtons.secondary.url',
      type: 'hero.ctaButtons.secondary.type' as 'external' | 'internal' | 'anchor',
      variant: 'secondary' as const,
      size: 'md' as const,
    },
    contact: {
      text: 'hero.ctaButtons.contact.text',
      url: 'hero.ctaButtons.contact.url',
      type: 'hero.ctaButtons.contact.type' as 'external' | 'internal' | 'anchor',
      variant: 'primary' as const,
      size: 'md' as const,
    },
    demo: {
      text: 'hero.ctaButtons.demo.text',
      url: 'hero.ctaButtons.demo.url',
      type: 'hero.ctaButtons.demo.type' as 'external' | 'internal' | 'anchor',
      variant: 'primary' as const,
      size: 'md' as const,
    },
  },
  
  // Services Section CTAs
  services: {
    learnMore: {
      text: 'Learn More',
      url: '/services',
      type: 'internal' as const,
      variant: 'outline' as const,
      size: 'md' as const,
    },
    getStarted: {
      text: 'Get Started',
      url: '/contact',
      type: 'internal' as const,
      variant: 'primary' as const,
      size: 'lg' as const,
    },
  },
  
  // Products Section CTAs
  products: {
    viewDetails: {
      text: 'View Details',
      url: '/products',
      type: 'internal' as const,
      variant: 'outline' as const,
      size: 'md' as const,
    },
    requestDemo: {
      text: 'Request Demo',
      url: '/contact',
      type: 'internal' as const,
      variant: 'primary' as const,
      size: 'lg' as const,
    },
  },
  
  // Contact Section CTAs
  contact: {
    sendMessage: {
      text: 'Send Message',
      url: '#contact-form',
      type: 'anchor' as const,
      variant: 'primary' as const,
      size: 'lg' as const,
    },
    callUs: {
      text: 'Call Us',
      url: 'tel:+622741234567',
      type: 'external' as const,
      variant: 'outline' as const,
      size: 'md' as const,
    },
  },
  
  // Footer CTAs
  footer: {
    newsletter: {
      text: 'Subscribe',
      url: '#newsletter',
      type: 'anchor' as const,
      variant: 'primary' as const,
      size: 'sm' as const,
    },
  },
};

// Helper function to get CTA config with translations
export function getCTAConfig(section: string, button: string, t: (key: string) => string): CTAConfig {
  const sectionConfig = ctaConfigs[section];
  if (!sectionConfig) {
    throw new Error(`CTA section not found: ${section}`);
  }
  
  const config = sectionConfig[button];
  if (!config) {
    throw new Error(`CTA config not found: ${section}.${button}`);
  }
  
  return {
    ...config,
    text: config.text.startsWith('hero.') ? t(config.text) : config.text,
    url: config.url.startsWith('hero.') ? t(config.url) : config.url,
  };
}

// Predefined CTA combinations for different contexts
export const ctaCombinations = {
  heroSlide1: ['primary'],
  heroSlide2: ['contact'],
  heroSlide3: ['primary'],
  heroSlide4: ['demo'],
  services: ['getStarted', 'learnMore'],
  products: ['requestDemo', 'viewDetails'],
  contact: ['sendMessage', 'callUs'],
};
