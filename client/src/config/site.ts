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
  tagline: 'Todo lo que necesitas, en un solo lugar.',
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

function isValidGooglePlayUrl(value: string, packageId: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:'
      && url.hostname === 'play.google.com'
      && url.pathname === '/store/apps/details'
      && url.searchParams.get('id') === packageId
    );
  } catch {
    return false;
  }
}

export const appStoreReady = isValidGooglePlayUrl(siteConfig.googlePlayUrl, 'com.yupper.user');
export const appStoreDriverReady = isValidGooglePlayUrl(siteConfig.googlePlayDriverUrl, 'com.yupper.partner');

export const publicNav = [
  { label: 'Inicio', to: '/' },
  { label: '¿Qué es YUPPER?', to: '/#que-es-yupper' },
  { label: 'Servicios', to: '/servicios' },
  { label: 'Beneficios', to: '/#beneficios' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Novedades', to: '/novedades' },
  { label: 'Descargar', to: '/descargar' },
] as const;
