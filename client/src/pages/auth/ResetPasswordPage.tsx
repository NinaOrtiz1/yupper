import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, KeyRound, LockKeyhole, TriangleAlert } from 'lucide-react';
import { clsx } from 'clsx';
import { Seo } from '@/components/Seo';
import { AuthCard, FormError, PasswordToggle } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(72, 'La contraseña es demasiado larga.')
      .regex(/[A-Za-z]/, 'Incluye al menos una letra.')
      .regex(/[0-9]/, 'Incluye al menos un número.'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden.',
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const { show } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const password = watch('password') ?? '';
  const checks = [
    { label: '8+ caracteres', ok: password.length >= 8 },
    { label: 'Una letra', ok: /[A-Za-z]/.test(password) },
    { label: 'Un número', ok: /[0-9]/.test(password) },
  ];

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      const result = await api.post<{ message: string }>('/auth/reset-password', {
        token,
        password: values.password,
      });
      setDone(true);
      show({ title: 'Contraseña actualizada', description: result.message, tone: 'success' });
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'No fue posible actualizar la contraseña. Intenta nuevamente.',
      );
    }
  };

  if (!token) {
    return (
      <>
        <Seo title="Restablecer contraseña — YUPPER" noindex />
        <AuthCard
          eyebrow="Recuperación"
          title="Enlace incompleto"
          description="No encontramos un token de recuperación en la dirección."
          backTo="/iniciar-sesion"
          backLabel="Volver a iniciar sesión"
        >
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">Token no encontrado</p>
              <p className="mt-1 text-xs leading-5 text-amber-800 dark:text-amber-300">
                Solicita un nuevo enlace de recuperación desde la página correspondiente.
              </p>
            </div>
          </div>
          <Link to="/recuperar-contrasena" className="mt-4 flex">
            <Button variant="primary" size="md" fullWidth rightIcon={<ArrowRight className="size-4" />}>
              Solicitar enlace
            </Button>
          </Link>
        </AuthCard>
      </>
    );
  }

  if (done) {
    return (
      <>
        <Seo title="Contraseña actualizada — YUPPER" noindex />
        <AuthCard eyebrow="Recuperación" title="Contraseña actualizada" description="Tu contraseña se cambió correctamente.">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            <p className="text-xs leading-5 text-emerald-800 dark:text-emerald-300">
              Por seguridad, las sesiones anteriores fueron invalidadas. Inicia sesión con tu nueva
              contraseña.
            </p>
          </div>
          <Link to="/iniciar-sesion" className="mt-4 flex">
            <Button variant="primary" size="md" fullWidth rightIcon={<ArrowRight className="size-4" />}>
              Iniciar sesión
            </Button>
          </Link>
        </AuthCard>
      </>
    );
  }

  return (
    <>
      <Seo title="Restablecer contraseña — YUPPER" description="Define una nueva contraseña para tu cuenta." noindex />
      <AuthCard
        eyebrow="Recuperación"
        title="Define una nueva contraseña"
        description="Elige una contraseña segura. Al guardarla, se cerrarán las sesiones anteriores."
        backTo="/iniciar-sesion"
        backLabel="Volver a iniciar sesión"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError && <FormError message={formError} />}

          <Input
            label="Nueva contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="Nueva contraseña"
            autoComplete="new-password"
            required
            leftIcon={<LockKeyhole className="size-4" aria-hidden />}
            rightSlot={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="grid grid-cols-3 gap-2" aria-live="polite">
            {checks.map((check) => (
              <span
                key={check.label}
                className={clsx(
                  'flex items-center gap-1 text-[10px] font-medium',
                  check.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400',
                )}
              >
                <span
                  className={clsx(
                    'size-1.5 rounded-full',
                    check.ok ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-white/20',
                  )}
                  aria-hidden
                />
                {check.label}
              </span>
            ))}
          </div>

          <Input
            label="Confirmar nueva contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="Repite la nueva contraseña"
            autoComplete="new-password"
            required
            leftIcon={<KeyRound className="size-4" aria-hidden />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
            Guardar contraseña <ArrowRight className="size-4" aria-hidden />
          </Button>
        </form>
      </AuthCard>
    </>
  );
}
