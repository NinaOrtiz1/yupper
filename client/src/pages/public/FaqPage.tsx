import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, LifeBuoy, MessageSquare, Search, ShieldCheck } from 'lucide-react';
import { clsx } from 'clsx';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { Accordion } from '@/components/public/Accordion';
import { CtaBand } from '@/components/public/CtaBand';
import { buttonStyles } from '@/components/ui/Button';

const faqData = [
  {
    category: 'General',
    question: '¿Qué es YUPPER?',
    answer:
      'YUPPER es un ecosistema digital que conecta clientes, conductores y comercios. Reúne una plataforma web, una aplicación móvil en preparación y paneles específicos para cada rol.',
  },
  {
    category: 'General',
    question: '¿YUPPER Web es lo mismo que la aplicación móvil?',
    answer:
      'Comparten identidad y cuenta. YUPPER Web está disponible desde el navegador; la aplicación Android se encuentra en preparación y se anunciará cuando esté publicada.',
  },
  {
    category: 'General',
    question: '¿La aplicación ya está disponible para descargar?',
    answer:
      'No por ahora. Cuando exista una ficha oficial en Google Play, el enlace y el código QR se habilitarán automáticamente en la página de descarga. No publicamos enlaces de tiendas no oficiales.',
  },
  {
    category: 'Cuenta y acceso',
    question: '¿Cómo creo una cuenta?',
    answer:
      'Desde la página de registro puedes crear una cuenta como cliente, conductor o comercio. Los comercios quedan sujetos a revisión administrativa antes de operar en la plataforma.',
  },
  {
    category: 'Cuenta y acceso',
    question: '¿Puedo cambiar el tipo de cuenta?',
    answer:
      'El rol se define al registrarse y está vinculado a los permisos de la cuenta. Si necesitas cambiar de rol, utiliza el formulario de contacto para revisar tu caso.',
  },
  {
    category: 'Cuenta y acceso',
    question: '¿Olvidé mi contraseña, qué hago?',
    answer:
      'Utiliza la opción “Recuperar contraseña” en el inicio de sesión. En desarrollo, el enlace de recuperación puede mostrarse en pantalla porque el envío de correo todavía no está configurado. En producción se enviará por el canal oficial.',
  },
  {
    category: 'Cuenta y acceso',
    question: '¿Cómo cierro sesión?',
    answer:
      'Desde el menú de tu cuenta en la parte superior del panel encontrarás la opción de cerrar sesión. La sesión se invalida en el servidor.',
  },
  {
    category: 'Cuenta y acceso',
    question: '¿Por qué se cierra mi sesión?',
    answer:
      'Las sesiones tienen una duración limitada y pueden invalidarse por seguridad, por ejemplo al cambiar la contraseña o si la cuenta es suspendida. También puedes cerrar sesión manualmente.',
  },
  {
    category: 'Servicios',
    question: '¿Qué servicios ofrece YUPPER?',
    answer:
      'YUPPER Customer está orientado a clientes, YUPPER Driver a conductores y YUPPER Merchant a comercios. Cada uno cuenta con un panel adaptado a su rol.',
  },
  {
    category: 'Servicios',
    question: '¿Cómo envío una solicitud?',
    answer:
      'Desde el panel de cliente puedes explorar comercios y productos, y enviar una solicitud. El estado se consulta en la sección de solicitudes y en las notificaciones de la cuenta.',
  },
  {
    category: 'Servicios',
    question: '¿Puedo cancelar una solicitud?',
    answer:
      'La cancelación está disponible mientras la solicitud no haya finalizado ni haya sido cancelada. Las condiciones exactas pueden variar según el estado del servicio.',
  },
  {
    category: 'Servicios',
    question: '¿Los pagos ya están habilitados?',
    answer:
      'No. Los pagos y las liquidaciones se encuentran entre las funciones previstas para etapas futuras. No se procesan cobros reales en esta versión.',
  },
  {
    category: 'Servicios',
    question: '¿Hay seguimiento en mapa?',
    answer:
      'La geolocalización y el seguimiento en mapa están previstos como funciones próximas. La versión actual no promete seguimiento en tiempo real.',
  },
  {
    category: 'Comercios',
    question: '¿Cómo registro mi comercio?',
    answer:
      'Crea una cuenta con el rol de comercio y completa los datos del negocio. La solicitud queda pendiente hasta que un administrador la revise y apruebe.',
  },
  {
    category: 'Comercios',
    question: '¿Qué ocurre después de la aprobación?',
    answer:
      'Una vez aprobado, el comercio puede acceder a su panel para configurar el perfil, publicar productos y atender solicitudes.',
  },
  {
    category: 'Comercios',
    question: '¿Cómo agrego productos?',
    answer:
      'Desde el panel de comercio puedes crear productos, asignar categorías, indicar precios, agregar imágenes y definir disponibilidad.',
  },
  {
    category: 'Comercios',
    question: '¿Puedo ocultar un producto temporalmente?',
    answer:
      'Sí. Cada producto cuenta con un estado de disponibilidad que puedes actualizar desde el panel de comercio.',
  },
  {
    category: 'Privacidad y seguridad',
    question: '¿Qué datos utiliza la plataforma?',
    answer:
      'Para operar, la plataforma utiliza datos de cuenta, datos necesarios para las solicitudes y registros de actividad. La información oficial y el detalle legal están en revisión; consulta el aviso de privacidad.',
  },
  {
    category: 'Privacidad y seguridad',
    question: '¿Se usan cookies?',
    answer:
      'La plataforma utiliza una cookie de sesión necesaria para mantener el acceso y almacenamiento local para recordar el tema visual. No se utilizan cookies publicitarias en esta versión.',
  },
  {
    category: 'Privacidad y seguridad',
    question: '¿Cómo protegen mi contraseña?',
    answer:
      'Las contraseñas se almacenan cifradas con bcrypt y nunca se muestran ni se envían por correo. La sesión se gestiona mediante una cookie httpOnly.',
  },
  {
    category: 'Privacidad y seguridad',
    question: '¿Puedo solicitar la eliminación de mi cuenta?',
    answer:
      'Puedes enviar la solicitud desde el formulario de contacto. El procedimiento formal de eliminación y conservación de datos está pendiente de definición legal y se documentará antes de la operación definitiva.',
  },
];

const categories = ['Todas', ...Array.from(new Set(faqData.map((item) => item.category)))];

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return faqData.filter((item) => {
      const matchesCategory = category === 'Todas' || item.category === category;
      const matchesQuery =
        !term || item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof faqData>();
    for (const item of filtered) {
      if (!map.has(item.category)) map.set(item.category, []);
      map.get(item.category)!.push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <>
      <Seo
        title="Preguntas frecuentes — YUPPER"
        description="Respuestas sobre cuentas, servicios, comercios, privacidad y el estado de la plataforma YUPPER."
        path="/preguntas-frecuentes"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqData.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }}
      />
      <PageHero
        eyebrow="Ayuda"
        title="Preguntas frecuentes."
        description="Respuestas directas sobre el funcionamiento de la plataforma, las cuentas, los servicios y la privacidad."
        breadcrumbs={[{ label: 'Preguntas frecuentes' }]}
      />

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-14">
          <div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar en las preguntas…"
                aria-label="Buscar preguntas frecuentes"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-navy-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={clsx(
                    'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                    category === item
                      ? 'border-navy-900 bg-navy-900 text-white dark:border-white dark:bg-white dark:text-navy-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy-900 dark:border-white/10 dark:bg-ink-800 dark:text-slate-300 dark:hover:text-white',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-8 space-y-8">
              {grouped.length > 0 ? (
                grouped.map(([group, items]) => (
                  <Reveal key={group}>
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-400">
                      <span className="size-1.5 rounded-full bg-coral-500" aria-hidden /> {group}
                    </h2>
                    <Accordion
                      items={items.map((item) => ({ question: item.question, answer: item.answer }))}
                    />
                  </Reveal>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
                  <Search className="mx-auto size-7 text-slate-400" aria-hidden />
                  <p className="mt-3 text-sm font-bold text-navy-900 dark:text-white">Sin resultados</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Prueba con otra palabra o restablece los filtros.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCategory('Todas');
                    }}
                    className="mt-4 text-sm font-bold text-coral-600 hover:underline dark:text-coral-400"
                  >
                    Restablecer búsqueda
                  </button>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-ink-800">
              <LifeBuoy className="size-5 text-coral-500" aria-hidden />
              <h2 className="mt-2 font-display text-base font-bold text-navy-900 dark:text-white">
                ¿No encuentras tu respuesta?
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Consulta el centro de ayuda o envía tu consulta al equipo.
              </p>
              <Link
                to="/contacto"
                className={buttonStyles({ variant: 'primary', size: 'sm', fullWidth: true, className: 'mt-4' })}
              >
                <MessageSquare className="size-4" aria-hidden /> Contactar
              </Link>
              <Link
                to="/ayuda"
                className={buttonStyles({ variant: 'outline', size: 'sm', fullWidth: true, className: 'mt-2' })}
              >
                <BookOpen className="size-4" aria-hidden /> Centro de ayuda
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Enlaces útiles</p>
              <div className="mt-3 space-y-2">
                {[
                  { label: 'Crear cuenta', to: '/crear-cuenta' },
                  { label: 'Recuperar contraseña', to: '/recuperar-contrasena' },
                  { label: 'Estado de la app', to: '/descargar' },
                  { label: 'Política de privacidad', to: '/privacidad' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-600 transition hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
                  >
                    {item.label}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 text-xs leading-5 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/5 dark:text-emerald-300">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
              Nunca compartas tu contraseña. El equipo de YUPPER no la solicita por ningún canal.
            </div>
          </aside>
        </div>
      </section>

      <CtaBand
        title="¿Necesitas una respuesta más específica?"
        description="Escríbenos y revisaremos tu consulta. También puedes explorar la plataforma desde una cuenta."
        primaryLabel="Crear cuenta"
        primaryTo="/crear-cuenta"
        secondaryLabel="Contacto"
        secondaryTo="/contacto"
      />
    </>
  );
}
