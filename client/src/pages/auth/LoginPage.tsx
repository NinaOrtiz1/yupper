import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, KeyRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { AuthCard, FormError, PasswordToggle } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import { demoCredentials, isDemoModeEnabled } from '@/lib/demo';
import { roleHome } from '@/lib/roles';

const schema = z.object({
  email: z.string().trim().toLowerCase().email('Ingresa un correo válido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

type FormValues = z.infer<typeof schema>;

const demoAccounts = [
  { role: 'Administrador', email: 'admin123@gmail.com', password: demoCredentials['admin123@gmail.com'] },
  { role: 'Editor', email: 'editor@yupper.local', password: demoCredentials['editor@yupper.local'] },
  { role: 'Cliente', email: 'customer@yupper.local', password: demoCredentials['customer@yupper.local'] },
  { role: 'Conductor', email: 'driver@yupper.local', password: demoCredentials['driver@yupper.local'] },
  { role: 'Comercio', email: 'merchant@yupper.local', password: demoCredentials['merchant@yupper.local'] },
];

export function LoginPage() {
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      const user = await login(values.email, values.password);
      const state = location.state as { from?: string } | null;
      const from = state?.from;
      const destination = from && from.startsWith('/') && !from.startsWith('//') ? from : roleHome(user);
      show({
        title: `Bienvenido, ${user.firstName}`,
        description: 'Sesión iniciada correctamente.',
        tone: 'success',
      });
      navigate(destination, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details) {
          for (const [field, messages] of Object.entries(error.details)) {
            if (field === 'email' || field === 'password') {
              setError(field, { message: messages[0] });
            }
          }
        }
        setFormError(error.message);
      } else {
        setFormError('No fue posible iniciar sesión. Revisa tu conexión e intenta nuevamente.');
      }
    }
  };

  const fillDemo = (email: string, password?: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password ?? '', { shouldValidate: true });
  };

  const demoEnabled = isDemoModeEnabled();

  return (
    <>
      <Seo title="Iniciar sesión — YUPPER" description="Accede a tu cuenta de YUPPER Web." noindex />
      <AuthCard
        eyebrow="Acceso"
        title="Inicia sesión"
        description="Accede a tu cuenta para gestionar los servicios y herramientas de tu rol."
        footer={
          <>
            ¿Aún no tienes cuenta?{' '}
            <Link to="/crear-cuenta" className="font-bold text-coral-600 hover:underline dark:text-coral-400">
              Crear cuenta
            </Link>
          </>
        }
      >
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

          <div>
            <Input
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              placeholder="Tu contraseña"
              autoComplete="current-password"
              required
              leftIcon={<LockKeyhole className="size-4" aria-hidden />}
              rightSlot={<PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
              error={errors.password?.message}
              {...register('password')}
            />
            <div className="mt-2 text-right">
              <Link
                to="/recuperar-contrasena"
                className="text-xs font-semibold text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
            Iniciar sesión <ArrowRight className="size-4" aria-hidden />
          </Button>

          <button
            type="button"
            disabled
            className="flex w-full items-center justify-center gap-2 rounded-control border border-slate-200 bg-white/60 px-4 py-3 text-sm font-semibold text-slate-500 opacity-75 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            aria-label="Continuar con Google (pendiente de configuración)"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.5-1.8 4.4-5.5 4.4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 4 1.5l2.7-2.7C16.8 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12Z"
              />
              <path fill="#34A853" d="M3.6 7.3l3.7 2.7c1-1.9 3-3.2 5.7-3.2 1.9 0 3.2.8 4 1.5l2.7-2.7C16.8 3.1 14.7 2 12 2 8.2 2 5 4.3 3.6 7.3Z"/>
              <path fill="#FBBC05" d="M3.6 16.7A10 10 0 0 0 12 19.8c2.9 0 5.3-.9 7.1-2.6l-3.3-2.7c-.8.6-2 1-3.8 1-2.6 0-4.7-1.7-5.4-4.1l-3.3 2.7C2.2 14.2 2.6 15.6 3.6 16.7Z"/>
              <path fill="#4285F4" d="M20.1 17.2c.7-1.1 1.1-2.4 1.1-3.2H12v4h5.5c-.2 1.3-.9 2.4-1.9 3.2l3.5 2.7a9.8 9.8 0 0 0 1-1.7l-1.1-.8Z"/>
            </svg>
            Continuar con Google
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-5 text-slate-400">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />
            Google OAuth está pendiente de configuración en este entorno local. La autenticación real se habilitará cuando se añadan las credenciales del proyecto.
          </p>
        </form>

        {(demoEnabled || import.meta.env.DEV) && (
          <details className="mt-6 rounded-xl border border-dashed border-slate-300 p-3 dark:border-white/15">
            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
              <KeyRound className="size-3.5" aria-hidden /> Cuentas de demostración{demoEnabled ? ' (modo demo activo)' : ' (solo desarrollo)'}
            </summary>
            <div className="mt-3 grid gap-1.5">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account.email, account.password)}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-left text-[11px] transition hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  <span className="font-bold text-navy-900 dark:text-white">{account.role}</span>
                  <span className="truncate text-slate-500 dark:text-slate-400">{account.email}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-4 text-slate-400">
              {demoEnabled
                ? 'Estas credenciales son ficticias y solo sirven para la demostración visual. No corresponden a cuentas reales.'
                : 'Las contraseñas temporales se configuran en server/.env y no se exponen en la interfaz ni en producción.'}
            </p>
          </details>
        )}
      </AuthCard>
    </>
  );
}
