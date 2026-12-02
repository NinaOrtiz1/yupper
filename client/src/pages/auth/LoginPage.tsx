import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, KeyRound, LockKeyhole, Mail } from 'lucide-react';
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
  { role: 'Repartidor', email: 'driver@yupper.local', password: demoCredentials['driver@yupper.local'] },
  { role: 'Comercio', email: 'merchant@yupper.local', password: demoCredentials['merchant@yupper.local'] },
];

export function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const googleButton = useRef<HTMLDivElement>(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const finishLogin = useCallback((user: Awaited<ReturnType<typeof login>>) => {
    const state = location.state as { from?: string } | null;
    const from = state?.from;
    const destination = from && from.startsWith('/') && !from.startsWith('//') ? from : roleHome(user);
    show({
      title: `Bienvenido, ${user.firstName}`,
      description: 'Sesión iniciada correctamente.',
      tone: 'success',
    });
    navigate(destination, { replace: true });
  }, [location.state, navigate, show]);

  useEffect(() => {
    if (!googleClientId || !googleButton.current) return;

    let active = true;
    const renderGoogleButton = () => {
      if (!active || !window.google || !googleButton.current) return;
      googleButton.current.replaceChildren();
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (!active || !response.credential) return;
          setFormError('');
          void loginWithGoogle(response.credential)
            .then(finishLogin)
            .catch((error: unknown) => {
              setFormError(
                error instanceof Error
                  ? error.message
                  : 'No fue posible iniciar sesión con Google. Intenta de nuevo.',
              );
            });
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(googleButton.current, {
        theme: 'outline',
        size: 'large',
        width: Math.max(240, Math.floor(googleButton.current.getBoundingClientRect().width)),
        text: 'signin_with',
      });
    };

    if (window.google) {
      renderGoogleButton();
    } else {
      let script = document.querySelector<HTMLScriptElement>('#yupper-google-identity');
      if (!script) {
        script = document.createElement('script');
        script.id = 'yupper-google-identity';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderGoogleButton);
    }

    return () => {
      active = false;
      const script = document.querySelector<HTMLScriptElement>('#yupper-google-identity');
      script?.removeEventListener('load', renderGoogleButton);
      googleButton.current?.replaceChildren();
    };
  }, [finishLogin, googleClientId, loginWithGoogle]);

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
      finishLogin(user);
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
      <Seo title="Iniciar sesión — YUPPER" description="Accede a tu cuenta de YUPPER desde el navegador." noindex />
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

          {googleClientId ? (
            <div ref={googleButton} className="flex min-h-11 w-full justify-center" />
          ) : (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 rounded-control border border-slate-200 bg-white/60 px-4 py-3 text-sm font-semibold text-slate-500 opacity-75 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            >
              Configura Google para habilitar este acceso
            </button>
          )}
        </form>

        {demoEnabled && (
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
