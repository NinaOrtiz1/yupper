const env = import.meta.env;

function clean(value?: string): string {
  return value?.trim() ?? '';
}

const defaultGooglePlayUrls = {
  user: 'https://play.google.com/store/apps/details?id=com.yupper.user',
  driver: 'https://play.google.com/store/apps/details?id=com.yupper.partner',
};

export const siteConfig = {
  name: 'YUPPER',
  tagline: 'Tus pedidos y mandados, más fáciles.',
  description:
    'Consulta comercios y productos disponibles, y envía solicitudes desde una sola plataforma. Los mandados independientes aún no están disponibles.',
  url: clean(env.VITE_SITE_URL) || (typeof window !== 'undefined' ? window.location.origin : ''),
  googlePlayUrl: clean(env.VITE_GOOGLE_PLAY_URL) || defaultGooglePlayUrls.user,
  googlePlayDriverUrl: clean(env.VITE_GOOGLE_PLAY_DRIVER_URL) || defaultGooglePlayUrls.driver,
  supportEmail: clean(env.VITE_SUPPORT_EMAIL),
  contactEmail: clean(env.VITE_CONTACT_EMAIL),
  socials: [
    { name: 'Instagram', url: clean(env.VITE_INSTAGRAM_URL) },
    { name: 'Facebook', url: clean(env.VITE_FACEBOOK_URL) },
    { name: 'X', url: clean(env.VITE_X_URL) },
  ].filter((social) => social.url.length > 0),
};

export function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const appStoreReady = isValidHttpUrl(siteConfig.googlePlayUrl);
export const appStoreDriverReady = isValidHttpUrl(siteConfig.googlePlayDriverUrl);

export const publicNav = [
  { label: 'Inicio', to: '/' },
  { label: 'Cómo funciona', to: '/#como-funciona' },
  { label: 'Ayuda', to: '/ayuda' },
] as const;
