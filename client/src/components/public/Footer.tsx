import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { siteConfig } from '@/config/site';

const columns = [
  {
    title: 'Plataforma',
    links: [
      { label: 'Cómo funciona', to: '/#como-funciona' },
      { label: 'Crear cuenta', to: '/crear-cuenta' },
      { label: 'Iniciar sesión', to: '/iniciar-sesion' },
      { label: 'Novedades', to: '/novedades' },
    ],
  },
  {
    title: 'Ayuda',
    links: [
      { label: 'Centro de ayuda', to: '/ayuda' },
      { label: 'Preguntas frecuentes', to: '/preguntas-frecuentes' },
      { label: 'Contacto', to: '/contacto' },
      { label: 'Nosotros', to: '/nosotros' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Política de privacidad', to: '/privacidad' },
      { label: 'Términos y condiciones', to: '/terminos' },
      { label: 'Información legal', to: '/legal' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  const email = siteConfig.contactEmail || siteConfig.supportEmail;

  return (
    <footer className="relative overflow-hidden bg-black text-slate-300">
      <div className="pointer-events-none absolute inset-0 hero-shell opacity-30" aria-hidden />
      <div className="container-page relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-md">
            <Logo variant="onDark" size="lg" />
            <p className="mt-5 text-sm leading-7 text-slate-400">
              YUPPER reúne comercios, productos y solicitudes en una sola plataforma. Las opciones dependen
              de lo que cada comercio tenga publicado y disponible.
            </p>
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-slate-400">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-rgb))]" aria-hidden />
              <p>
                Las funciones disponibles dependen del rol asignado a cada cuenta.
              </p>
            </div>
            {email && (
              <a
                href={`mailto:${email}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[rgb(var(--brand-yellow-rgb))]"
              >
                <Mail className="size-4" aria-hidden /> {email}
              </a>
            )}
            {siteConfig.socials.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {siteConfig.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 underline-offset-4 hover:text-white hover:underline"
                  >
                    {social.name} <ArrowUpRight className="size-3" aria-hidden />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-white">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-slate-400 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} YUPPER. Una sola plataforma para tus pedidos.</p>
        </div>
      </div>
    </footer>
  );
}
