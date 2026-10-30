import { useEffect } from 'react';
import { siteConfig } from '@/config/site';

function setMeta(selector: string, attribute: 'content' | 'href', value: string) {
  let element = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (!element) {
    if (selector.startsWith('link')) {
      element = document.createElement('link');
      (element as HTMLLinkElement).rel = selector.includes('canonical') ? 'canonical' : 'alternate';
      document.head.appendChild(element);
    } else {
      element = document.createElement('meta');
      const name = selector.match(/\[(?:name|property)="([^"]+)"\]/)?.[1];
      if (name) {
        if (selector.includes('property=')) element.setAttribute('property', name);
        else element.setAttribute('name', name);
      }
      document.head.appendChild(element);
    }
  }
  element.setAttribute(attribute, value);
}

export function Seo({
  title,
  description = siteConfig.description,
  noindex = false,
  path,
  type = 'website',
  image,
  jsonLd,
}: {
  title?: string;
  description?: string;
  noindex?: boolean;
  path?: string;
  type?: 'website' | 'article';
  image?: string;
  jsonLd?: Record<string, unknown>;
}) {
  useEffect(() => {
    const fullTitle = title
      ? title.includes('YUPPER')
        ? title
        : `${title} · YUPPER`
      : 'YUPPER — Todo lo que necesitas, en un solo lugar';
    document.title = fullTitle;

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="robots"]', 'content', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:type"]', 'content', type);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:site_name"]', 'content', 'YUPPER');
    setMeta('meta[name="twitter:card"]', 'content', image ? 'summary_large_image' : 'summary');
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:description"]', 'content', description);

    const base = siteConfig.url || window.location.origin;
    const canonical = `${base}${path ?? window.location.pathname}`.replace(/\/$/, '') || base;
    setMeta('meta[property="og:url"]', 'content', canonical);
    setMeta('link[rel="canonical"]', 'href', canonical);

    if (image) {
      const absoluteImage = image.startsWith('http') ? image : `${base}${image}`;
      setMeta('meta[property="og:image"]', 'content', absoluteImage);
      setMeta('meta[name="twitter:image"]', 'content', absoluteImage);
    }
  }, [title, description, noindex, path, type, image]);

  useEffect(() => {
    const id = 'yupper-json-ld';
    const existing = document.getElementById(id);
    if (!jsonLd) {
      existing?.remove();
      return;
    }
    const script = (existing ?? document.createElement('script')) as HTMLScriptElement;
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    if (!existing) document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [jsonLd]);

  return null;
}
