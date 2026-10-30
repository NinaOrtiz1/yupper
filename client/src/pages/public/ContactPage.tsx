import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { Input, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { useContent } from '@/hooks/usePublicData';
import { api, ApiError } from '@/lib/api';
import { siteConfig } from '@/config/site';

const schema = z.object({
  name: z.string().trim().min(2, 'Ingresa tu nombre.').max(80, 'Máximo 80 caracteres.'),
  email: z.string().trim().toLowerCase().email('Ingresa un correo válido.'),
  subject: z.string().trim().min(3, 'Ingresa un asunto.').max(120, 'Máximo 120 caracteres.'),
  message: z
    .string()
    .trim()
    .min(10, 'Cuéntanos un poco más (mínimo 10 caracteres).')
    .max(4000, 'Máximo 4000 caracteres.'),
  accept: z.boolean().refine((value) => value, 'Debes aceptar el aviso de privacidad.'),
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof schema>;

const subjects = [
  'Consulta general',
  'Soporte de cuenta',
  'Información para comercios',
  'Estado de la aplicación',
  'Alianzas y colaboración',
  'Privacidad y datos',
];

export function ContactPage() {
  const { content } = useContent();
  const { show } = useToast();
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const contact = content.contact;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      subject: subjects[0],
      message: '',
      accept: false,
      website: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSendError('');
    try {
      const result = await api.post<{ message: string }>('/public/contact', {
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
        website: values.website,
      });
      setSent(true);
      reset({
        name: '',
        email: '',
        subject: subjects[0],
        message: '',
        accept: false,
        website: '',
      });
      show({
        title: 'Mensaje enviado',
        description: result.message,
        tone: 'success',
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details) {
          for (const [field, messages] of Object.entries(error.details)) {
            if (field in schema.shape) {
              setError(field as keyof FormValues, { message: messages[0] });
            }
          }
        }
        setSendError(error.message);
        show({ title: 'No se pudo enviar', description: error.message, tone: 'error' });
      } else {
        setSendError('No fue posible enviar el mensaje. Intenta nuevamente.');
        show({ title: 'Error de conexión', description: 'Revisa tu conexión e intenta de nuevo.', tone: 'error' });
      }
    }
  };

  const email = contact?.email || siteConfig.contactEmail || siteConfig.supportEmail;
  const phone = contact?.phone || '';
  const address = contact?.address || '';

  return (
    <>
      <Seo
        title="Contacto — YUPPER"
        description="Envía un mensaje al equipo de YUPPER y consulta los canales oficiales disponibles."
        path="/contacto"
      />
      <PageHero
        eyebrow="Contacto"
        title="Hablemos de lo que necesitas."
        description="Utiliza el formulario para enviar una consulta. Los canales oficiales de atención se publicarán cuando estén confirmados."
        breadcrumbs={[{ label: 'Contacto' }]}
      />

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <Reveal>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-coral-500/10 text-coral-500">
                  <MessageSquare className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                    Formulario de contacto
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Todos los campos marcados con * son obligatorios.
                  </p>
                </div>
              </div>

              {sent && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <div>
                    <p className="font-bold">Mensaje recibido.</p>
                    <p className="mt-0.5 text-xs leading-5">
                      El equipo de YUPPER lo revisará cuando el canal de soporte esté habilitado.
                    </p>
                  </div>
                </div>
              )}

              {sendError && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-coral-200 bg-coral-50 p-4 text-sm text-coral-800 dark:border-coral-500/20 dark:bg-coral-500/10 dark:text-coral-300"
                >
                  <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
                  {sendError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
                <div className="hidden" aria-hidden>
                  <label htmlFor="website">No completar</label>
                  <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nombre completo"
                    placeholder="Tu nombre"
                    autoComplete="name"
                    required
                    error={errors.name?.message}
                    {...register('name')}
                  />
                  <Input
                    label="Correo electrónico"
                    type="email"
                    placeholder="tu@correo.com"
                    autoComplete="email"
                    required
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-navy-900 dark:text-slate-100"
                  >
                    Asunto <span className="text-coral-500">*</span>
                  </label>
                  <select
                    id="subject"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-navy-950 shadow-sm outline-none transition focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
                    aria-invalid={Boolean(errors.subject)}
                    {...register('subject')}
                  >
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                  {errors.subject?.message && (
                    <p className="mt-1.5 text-xs font-medium text-coral-600 dark:text-coral-400">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <Textarea
                  label="Mensaje"
                  placeholder="Cuéntanos en qué podemos ayudarte…"
                  rows={6}
                  required
                  error={errors.message?.message}
                  hint="No incluyas contraseñas, datos de tarjetas ni información sensible."
                  {...register('message')}
                />

                <div>
                  <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-slate-300 text-coral-500 focus:ring-coral-500"
                      {...register('accept')}
                    />
                    <span>
                      Acepto que mi mensaje sea utilizado para atender esta consulta, conforme al{' '}
                      <Link to="/privacidad" className="font-semibold text-navy-900 underline underline-offset-2 dark:text-white">
                        aviso de privacidad
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.accept?.message && (
                    <p className="mt-1.5 text-xs font-medium text-coral-600 dark:text-coral-400">
                      {errors.accept.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-white/5">
                  <Button type="submit" variant="primary" size="md" loading={isSubmitting} leftIcon={<Send className="size-4" />}>
                    Enviar mensaje
                  </Button>
                  <p className="text-[11px] text-slate-400">
                    Se aplican límites de envío para prevenir abuso.
                  </p>
                </div>
              </form>
            </div>
          </Reveal>

          <div className="space-y-4">
            <Reveal delay={60}>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">Canales oficiales</h3>
                {email || phone || address ? (
                  <ul className="mt-4 space-y-3">
                    {email && (
                      <li>
                        <a
                          href={`mailto:${email}`}
                          className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-slate-200 dark:border-white/5 dark:hover:border-white/10"
                        >
                          <Mail className="mt-0.5 size-4 shrink-0 text-coral-500" aria-hidden />
                          <span>
                            <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                              Correo
                            </span>
                            <span className="mt-0.5 block text-sm font-semibold text-navy-900 dark:text-white">
                              {email}
                            </span>
                          </span>
                        </a>
                      </li>
                    )}
                    {phone && (
                      <li>
                        <a
                          href={`tel:${phone.replace(/\s+/g, '')}`}
                          className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-slate-200 dark:border-white/5 dark:hover:border-white/10"
                        >
                          <Phone className="mt-0.5 size-4 shrink-0 text-coral-500" aria-hidden />
                          <span>
                            <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                              Teléfono
                            </span>
                            <span className="mt-0.5 block text-sm font-semibold text-navy-900 dark:text-white">
                              {phone}
                            </span>
                          </span>
                        </a>
                      </li>
                    )}
                    {address && (
                      <li className="flex items-start gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-coral-500" aria-hidden />
                        <span>
                          <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                            Dirección
                          </span>
                          <span className="mt-0.5 block text-sm font-semibold text-navy-900 dark:text-white">
                            {address}
                          </span>
                        </span>
                      </li>
                    )}
                  </ul>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-xs leading-6 text-slate-500 dark:border-white/10 dark:text-slate-400">
                    Los canales oficiales de correo, teléfono y dirección están pendientes de confirmación.
                    El formulario registra tu mensaje para su revisión.
                  </div>
                )}
                {contact?.note && <p className="mt-3 text-[11px] leading-5 text-slate-400">{contact.note}</p>}
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">Antes de escribir</h3>
                <div className="mt-3 space-y-2.5">
                  {[
                    { label: 'Preguntas frecuentes', to: '/preguntas-frecuentes' },
                    { label: 'Centro de ayuda', to: '/ayuda' },
                    { label: 'Estado de la aplicación', to: '/descargar' },
                    { label: 'Aviso de privacidad', to: '/privacidad' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                    >
                      {item.label}
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/5">
                <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                <p className="mt-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Protege tu información
                </p>
                <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-300/80">
                  Nunca solicitamos contraseñas por correo ni por formularios. Si recibes un mensaje
                  sospechoso, no compartas tus datos.
                </p>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-ink-800 dark:text-slate-400">
                <Clock className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
                No se promete un tiempo de respuesta hasta que el canal de soporte esté habilitado
                formalmente.
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
