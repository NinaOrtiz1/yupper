import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  LifeBuoy,
  LockKeyhole,
  MessageSquare,
  ShieldCheck,
  Store,
  UserRound,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { CtaBand } from '@/components/public/CtaBand';
import { buttonStyles } from '@/components/ui/Button';

const guides = [
  {
    icon: UserRound,
    title: 'Primeros pasos',
    description: 'Crea tu cuenta, inicia sesión y conoce el panel correspondiente a tu rol.',
    links: [
      { label: 'Crear una cuenta', to: '/crear-cuenta' },
      { label: 'Iniciar sesión', to: '/iniciar-sesion' },
      { label: 'Preguntas frecuentes', to: '/preguntas-frecuentes' },
    ],
  },
  {
    icon: KeyRound,
    title: 'Cuenta y acceso',
    description: 'Recupera tu contraseña, gestiona tu perfil y entiende la duración de la sesión.',
    links: [
      { label: 'Recuperar contraseña', to: '/recuperar-contrasena' },
      { label: 'Mi cuenta', to: '/app/cuenta' },
      { label: 'Privacidad', to: '/privacidad' },
    ],
  },
  {
    icon: Store,
    title: 'Comercios',
    description: 'Registra tu negocio, espera la aprobación y administra tu catálogo y solicitudes.',
    links: [
      { label: 'Registrar comercio', to: '/crear-cuenta?rol=merchant' },
      { label: 'Servicio Merchant', to: '/servicios/merchant' },
      { label: 'Contacto', to: '/contacto' },
    ],
  },
  {
    icon: LockKeyhole,
    title: 'Seguridad',
    description: 'Protege tu cuenta y reconoce las prácticas seguras dentro de la plataforma.',
    links: [
      { label: 'Consejos de seguridad', to: '/preguntas-frecuentes' },
      { label: 'Términos y condiciones', to: '/terminos' },
      { label: 'Información legal', to: '/legal' },
    ],
  },
];

export function HelpPage() {
  return (
    <>
      <Seo
        title="Centro de ayuda — YUPPER"
        description="Guías rápidas para usar YUPPER Web, gestionar tu cuenta y resolver dudas frecuentes."
        path="/ayuda"
      />
      <PageHero
        eyebrow="Centro de ayuda"
        title="Encuentra el camino más rápido."
        description="Guías breves y enlaces directos para resolver las dudas más comunes sobre la plataforma, las cuentas y los servicios."
        breadcrumbs={[{ label: 'Ayuda' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/preguntas-frecuentes" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            <BookOpen className="size-4" aria-hidden /> Preguntas frecuentes
          </Link>
          <Link to="/contacto" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            <MessageSquare className="size-4" aria-hidden /> Contactar
          </Link>
        </div>
      </PageHero>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <div className="grid gap-5 sm:grid-cols-2">
            {guides.map((guide, index) => (
              <Reveal key={guide.title} delay={index * 60}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800">
                  <span className="grid size-11 place-items-center rounded-xl bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                    <guide.icon className="size-5" aria-hidden />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold text-navy-900 dark:text-white">
                    {guide.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {guide.description}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-white/5">
                    {guide.links.map((link) => (
                      <Link
                        key={link.to + link.label}
                        to={link.to}
                        className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-600 transition hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
                      >
                        {link.label}
                        <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-coral-500/10 text-coral-500">
                  <LifeBuoy className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">
                    ¿Tu caso no está cubierto?
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Envía una consulta con el formulario de contacto. El equipo la revisará cuando el canal
                    de soporte esté habilitado.
                  </p>
                </div>
              </div>
              <Link to="/contacto" className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                Enviar consulta <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-4 text-xs leading-5 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/5 dark:text-emerald-300">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
              El equipo de YUPPER nunca solicita contraseñas, códigos de verificación ni datos de pago por
              correo o mensajería.
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Accede a la plataforma y resuelve sobre la marcha."
        description="Inicia sesión o crea una cuenta para explorar las funciones disponibles."
        primaryLabel="Usar YUPPER Web"
        primaryTo="/app"
        secondaryLabel="Crear cuenta"
        secondaryTo="/crear-cuenta"
      />
    </>
  );
}
