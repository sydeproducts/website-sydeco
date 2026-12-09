import { describe, expect, it } from 'vitest';
import { BLOG_STORAGE_BASE, blogThumbnailUrl, isValidBlogSlug, renderBlogHtml } from '@/lib/blog';

describe('renderBlogHtml', () => {
  it('strips slash-delimited event handlers and invalid img src', () => {
    const html = renderBlogHtml('<img/src=x/onerror=alert(1)>');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('alert(1)');
    expect(html).not.toContain('src=x');
    expect(html).toBe('');
  });

  it('strips unpaired script tags', () => {
    const html = renderBlogHtml('<p>Safe intro</p><script src=x>');
    expect(html).toBe('<p>Safe intro</p>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('src=x');
  });

  it('decodes HTML entities and strips javascript: hrefs on anchors', () => {
    const html = renderBlogHtml('<a href="&#106;avascript:alert(1)" onclick="alert(2)">Click</a>');
    expect(html).toBe('<p><a>Click</a></p>');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('&#106;');
    expect(html).not.toContain('onclick');
  });

  it('strips svg tags and their event handlers/content', () => {
    const html = renderBlogHtml('<p>Before</p><svg onload=alert(1)><circle/></svg><p>After</p>');
    expect(html).toBe('<p>Before</p><p>After</p>');
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('onload');
    expect(renderBlogHtml('<p>Before</p><svg onload=alert(1)>')).toBe('<p>Before</p>');
  });

  it('strips math tags and their content', () => {
    const html = renderBlogHtml('<p>Before</p><math><mi>x</mi></math><p>After</p>');
    expect(html).toBe('<p>Before</p><p>After</p>');
    expect(html).not.toContain('<math');
  });

  it('strips meta refresh tags', () => {
    const html = renderBlogHtml('<meta http-equiv="refresh" content="0;url=https://evil.example"><p>Text</p>');
    expect(html).toBe('<p>Text</p>');
    expect(html).not.toContain('<meta');
  });

  it('renders safe markdown headings, lists, formatting, and links', () => {
    const markdown = [
      '# Main Title',
      '',
      '## Subtitle',
      '',
      '- First **bold** item',
      '- Second *italic* item with `inline`',
      '',
      'Visit [Sydeco](https://www.syde.co/docs) for details.',
    ].join('\n');

    const html = renderBlogHtml(markdown);
    expect(html).toContain('<h1>Main Title</h1>');
    expect(html).toContain('<h2>Subtitle</h2>');
    expect(html).toContain('<ul><li>First <strong>bold</strong> item</li><li>Second <em>italic</em> item with <code>inline</code></li></ul>');
    expect(html).toContain('<p>Visit <a href="https://www.syde.co/docs" rel="noopener noreferrer">Sydeco</a> for details.</p>');
  });

  it('preserves asterisks in markdown URLs and alt text without corrupting HTML attributes', () => {
    const markdown = 'See [docs *v2*](https://www.syde.co/path/a*b*c) and ![img *alt*](https://blog.ritapi.io/a*b*.png).';
    const html = renderBlogHtml(markdown);
    expect(html).toContain('<a href="https://www.syde.co/path/a*b*c" rel="noopener noreferrer">docs <em>v2</em></a>');
    expect(html).toContain('<img src="https://blog.ritapi.io/a*b*.png" alt="img *alt*">');
  });

  it('handles > inside quoted HTML attributes without corrupting markdown splitting', () => {
    const html = renderBlogHtml('<a href="https://www.syde.co/?q=a>b">Check *this*</a>');
    expect(html).toContain('<a href="https://www.syde.co/?q=a&gt;b" rel="noopener noreferrer">Check <em>this</em></a>');
  });
});

describe('blogThumbnailUrl', () => {
  it('resolves relative filenames to BLOG_STORAGE_BASE', () => {
    expect(blogThumbnailUrl('posts/cover.png')).toBe(`${BLOG_STORAGE_BASE}posts/cover.png`);
  });

  it('allows relative root paths', () => {
    expect(blogThumbnailUrl('/images/cover.png')).toBe('/images/cover.png');
  });

  it('allows https://blog.ritapi.io/ URLs', () => {
    expect(blogThumbnailUrl('https://blog.ritapi.io/storage/cover.png')).toBe(
      'https://blog.ritapi.io/storage/cover.png',
    );
  });

  it('returns null for unknown hosts, non-https blog.ritapi.io, protocol-relative, or dangerous schemes', () => {
    expect(blogThumbnailUrl()).toBeNull();
    expect(blogThumbnailUrl('')).toBeNull();
    expect(blogThumbnailUrl('http://blog.ritapi.io/storage/cover.png')).toBeNull();
    expect(blogThumbnailUrl('https://evil.example/cover.png')).toBeNull();
    expect(blogThumbnailUrl('https://blog.ritapi.io.evil.example/cover.png')).toBeNull();
    expect(blogThumbnailUrl('//evil.example/cover.png')).toBeNull();
    expect(blogThumbnailUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('isValidBlogSlug', () => {
  it('accepts alphanumeric, hyphen, and underscore slugs up to 200 chars', () => {
    expect(isValidBlogSlug('foundational-doctrine_2026')).toBe(true);
    expect(isValidBlogSlug('a'.repeat(200))).toBe(true);
  });

  it('rejects empty, oversized, path-traversal, or query-bearing slugs', () => {
    expect(isValidBlogSlug('')).toBe(false);
    expect(isValidBlogSlug('a'.repeat(201))).toBe(false);
    expect(isValidBlogSlug('../etc/passwd')).toBe(false);
    expect(isValidBlogSlug('post?foo=bar')).toBe(false);
  });
});
