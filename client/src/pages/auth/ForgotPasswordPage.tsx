import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Copy, Mail, ShieldCheck, TriangleAlert } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { AuthCard, FormError } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';

const schema = z.object({
  email: z.string().trim().toLowerCase().email('Ingresa un correo válido.'),
});

type FormValues = z.infer<typeof schema>;

interface ForgotResponse {
  message: string;
  devResetToken?: string;
  devNote?: string;
}

export function ForgotPasswordPage() {
  const { show } = useToast();
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState<ForgotResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      const data = await api.post<ForgotResponse>('/auth/forgot-password', { email: values.email });
      setResult(data);
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'No fue posible procesar la solicitud. Revisa tu conexión e intenta nuevamente.',
      );
    }
  };

  const copyToken = async () => {
    if (!result?.devResetToken) return;
    try {
      await navigator.clipboard.writeText(result.devResetToken);
      show({ title: 'Token copiado', tone: 'success' });
    } catch {
      show({ title: 'No se pudo copiar el token', tone: 'error' });
    }
  };

  return (
    <>
      <Seo
        title="Recuperar contraseña — YUPPER"
        description="Solicita instrucciones para restablecer tu contraseña de YUPPER."
        noindex
      />
      <AuthCard
        eyebrow="Recuperación"
        title="Recupera tu contraseña"
        description="Ingresa el correo asociado a tu cuenta. Si está registrado, generaremos un enlace de recuperación."
        backTo="/iniciar-sesion"
        backLabel="Volver a iniciar sesión"
        footer={
          <>
            ¿No tienes cuenta?{' '}
            <Link to="/crear-cuenta" className="font-bold text-coral-600 hover:underline dark:text-coral-400">
              Crear cuenta
            </Link>
          </>
        }
      >
        {result ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              <div>
                <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Solicitud procesada</p>
                <p className="mt-1 text-xs leading-5 text-emerald-800 dark:text-emerald-300">{result.message}</p>
              </div>
            </div>

            {result.devResetToken && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <TriangleAlert className="size-3.5" aria-hidden /> Entorno de desarrollo
                </p>
                <p className="mt-1 text-[11px] leading-5 text-amber-800/80 dark:text-amber-300/80">{result.devNote}</p>
                <code className="mt-2 block break-all rounded-lg bg-white/70 p-2 text-[10px] text-amber-900 dark:bg-black/20 dark:text-amber-200">
                  {result.devResetToken}
                </code>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to={`/restablecer-contrasena?token=${encodeURIComponent(result.devResetToken)}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-bold text-white transition hover:bg-amber-700"
                  >
                    Restablecer ahora <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={copyToken}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 px-3 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:text-amber-300 dark:hover:bg-amber-500/10"
                  >
                    <Copy className="size-3.5" aria-hidden /> Copiar token
                  </button>
                </div>
              </div>
            )}

            {!result.devResetToken && (
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                Si no recibes instrucciones, verifica que el correo sea correcto. El envío automático de
                correos se habilitará antes de la operación definitiva.
              </p>
            )}

            <Button
              type="button"
              variant="outline"
              size="md"
              fullWidth
              onClick={() => setResult(null)}
            >
              Enviar a otro correo
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {formError && <FormError message={formError} />}
            <Input
              label="Correo electrónico"
              type="email"
              placeholder="tu@correo.com"
              autoComplete="email"
              required
              leftIcon={<Mail className="size-4" aria-hidden />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
              Enviar instrucciones <ArrowRight className="size-4" aria-hidden />
            </Button>
            <p className="flex items-start gap-1.5 text-[11px] leading-5 text-slate-400">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />
              Por seguridad, no confirmamos si un correo está registrado. El enlace de recuperación expira
              en una hora.
            </p>
          </form>
        )}
      </AuthCard>
    </>
  );
}
