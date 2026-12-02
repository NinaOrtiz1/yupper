import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Car, Check, CircleAlert, LockKeyhole, Mail, Store, UserRound } from 'lucide-react';
import { clsx } from 'clsx';
import { Seo } from '@/components/Seo';
import { AuthCard, FormError, PasswordToggle } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import { roleHome } from '@/lib/roles';

const schema = z
  .object({
    firstName: z.string().trim().min(2, 'Ingresa tu nombre.').max(60),
    lastName: z.string().trim().min(2, 'Ingresa tu apellido.').max(60),
    email: z.string().trim().toLowerCase().email('Ingresa un correo válido.'),
    phone: z.string().trim().max(30, 'Máximo 30 caracteres.').optional(),
    role: z.enum(['CUSTOMER', 'DRIVER', 'MERCHANT']),
    businessName: z.string().trim().max(100).optional(),
    businessCategory: z.string().trim().max(60).optional(),
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(72, 'La contraseña es demasiado larga.')
      .regex(/[A-Za-z]/, 'Incluye al menos una letra.')
      .regex(/[0-9]/, 'Incluye al menos un número.'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña.'),
    acceptTerms: z.boolean().refine((value) => value, 'Debes aceptar los términos para continuar.'),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'MERCHANT' && !data.businessName?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['businessName'],
        message: 'Ingresa el nombre del negocio.',
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Las contraseñas no coinciden.',
      });
    }
  });

type FormValues = z.infer<typeof schema>;
type Role = FormValues['role'];

const formFields = new Set<keyof FormValues>([
  'firstName',
  'lastName',
  'email',
  'phone',
  'role',
  'businessName',
  'businessCategory',
  'password',
  'confirmPassword',
  'acceptTerms',
]);

const roleOptions: { value: Role; label: string; description: string; icon: typeof UserRound }[] = [
  { value: 'CUSTOMER', label: 'Cliente', description: 'Realiza solicitudes y consulta su estado.', icon: UserRound },
  { value: 'DRIVER', label: 'Repartidor', description: 'Gestiona las solicitudes asignadas.', icon: Car },
  { value: 'MERCHANT', label: 'Comercio', description: 'Administra tu negocio y catálogo.', icon: Store },
];

const categories = ['General', 'Restaurante', 'Comida rápida', 'Farmacia', 'Tienda', 'Servicios', 'Otro'];

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = (['CUSTOMER', 'DRIVER', 'MERCHANT'] as const).includes(
    (params.get('rol') ?? '').toUpperCase() as Role,
  )
    ? ((params.get('rol') ?? '').toUpperCase() as Role)
    : 'CUSTOMER';

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: initialRole,
      businessName: '',
      businessCategory: 'General',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const role = watch('role');
  const password = watch('password') ?? '';

  const checks = [
    { label: 'Al menos 8 caracteres', ok: password.length >= 8 },
    { label: 'Incluye una letra', ok: /[A-Za-z]/.test(password) },
    { label: 'Incluye un número', ok: /[0-9]/.test(password) },
  ];

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      const user = await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone?.trim() || undefined,
        password: values.password,
        role: values.role,
        businessName: values.role === 'MERCHANT' ? values.businessName?.trim() : undefined,
        businessCategory: values.role === 'MERCHANT' ? values.businessCategory : undefined,
        acceptTerms: true,
      });
      show({
        title: 'Cuenta creada',
        description:
          values.role === 'DRIVER'
            ? 'Tu cuenta de repartidor quedó pendiente de aprobación administrativa.'
            : values.role === 'MERCHANT'
              ? 'Tu comercio queda pendiente de revisión administrativa.'
              : 'Ya puedes utilizar las funciones disponibles de tu cuenta.',
        tone: 'success',
      });
      navigate(roleHome(user), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details) {
          for (const [field, messages] of Object.entries(error.details)) {
            if (formFields.has(field as keyof FormValues)) {
              setError(field as keyof FormValues, { message: messages[0] });
            }
          }
        }
        setFormError(error.message);
      } else {
        setFormError('No fue posible crear la cuenta. Revisa tu conexión e intenta nuevamente.');
      }
    }
  };

  return (
    <>
      <Seo title="Crear cuenta — YUPPER" description="Regístrate en YUPPER como cliente, repartidor o comercio." noindex />
      <AuthCard
        eyebrow="Registro"
        title="Crea tu cuenta"
        description="Elige tu rol y completa tus datos. Las cuentas de repartidor y los comercios requieren aprobación administrativa."
        footer={
          <>
            ¿Ya tienes una cuenta?{' '}
            <Link to="/iniciar-sesion" className="font-bold text-coral-600 hover:underline dark:text-coral-400">
              Iniciar sesión
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError && <FormError message={formError} />}

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-navy-900 dark:text-slate-100">Tipo de cuenta</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {roleOptions.map((option) => {
                const active = role === option.value;
                return (
                  <label
                    key={option.value}
                    className={clsx(
                      'flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition',
                      active
                        ? 'border-coral-400 bg-coral-50/60 ring-2 ring-coral-500/10 dark:border-coral-500/60 dark:bg-coral-500/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-ink-800 dark:hover:border-white/20',
                    )}
                  >
                    <input
                      type="radio"
                      value={option.value}
                      className="sr-only"
                      {...register('role')}
                    />
                    <span className="flex items-center justify-between gap-2">
                      <option.icon
                        className={clsx('size-4', active ? 'text-coral-500' : 'text-slate-400')}
                        aria-hidden
                      />
                      {active && <Check className="size-3.5 text-coral-500" aria-hidden />}
                    </span>
                    <span className="text-xs font-bold text-navy-900 dark:text-white">{option.label}</span>
                    <span className="text-[10px] leading-4 text-slate-500 dark:text-slate-400">
                      {option.description}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nombre"
              placeholder="Nombre"
              autoComplete="given-name"
              required
              error={errors.firstName?.message}
              {...register('firstName')}
            />
            <Input
              label="Apellido"
              placeholder="Apellido"
              autoComplete="family-name"
              required
              error={errors.lastName?.message}
              {...register('lastName')}
            />
          </div>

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

          <Input
            label="Teléfono"
            type="tel"
            placeholder="Opcional"
            autoComplete="tel"
            error={errors.phone?.message}
            hint="Opcional. Puedes agregarlo más adelante."
            {...register('phone')}
          />

          {role === 'MERCHANT' && (
            <div className="space-y-4 rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <CircleAlert className="size-3.5" aria-hidden /> Datos del comercio
              </p>
              <Input
                label="Nombre del negocio"
                placeholder="Nombre comercial"
                required
                error={errors.businessName?.message}
                {...register('businessName')}
              />
              <div>
                <label
                  htmlFor="businessCategory"
                  className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-100"
                >
                  Categoría
                </label>
                <select
                  id="businessCategory"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-navy-950 shadow-sm outline-none transition focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
                  {...register('businessCategory')}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] leading-5 text-amber-800/80 dark:text-amber-300/80">
                El perfil quedará pendiente hasta que un administrador lo apruebe.
              </p>
            </div>
          )}

          <Input
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="Crea una contraseña"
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
                  'flex items-center gap-1 text-[10px] font-medium leading-4',
                  check.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400',
                )}
              >
                <span
                  className={clsx(
                    'grid size-3.5 shrink-0 place-items-center rounded-full',
                    check.ok ? 'bg-emerald-500/15' : 'bg-slate-200 dark:bg-white/10',
                  )}
                >
                  <Check className="size-2.5" aria-hidden />
                </span>
                {check.label}
              </span>
            ))}
          </div>

          <Input
            label="Confirmar contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="Repite la contraseña"
            autoComplete="new-password"
            required
            leftIcon={<LockKeyhole className="size-4" aria-hidden />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div>
            <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                className="mt-0.5 size-4 rounded border-slate-300 text-coral-500 focus:ring-coral-500"
                {...register('acceptTerms')}
              />
              <span>
                Acepto los{' '}
                <Link
                  to="/terminos"
                  target="_blank"
                  className="font-semibold text-navy-900 underline underline-offset-2 dark:text-white"
                >
                  términos y condiciones
                </Link>{' '}
                y el{' '}
                <Link
                  to="/privacidad"
                  target="_blank"
                  className="font-semibold text-navy-900 underline underline-offset-2 dark:text-white"
                >
                  aviso de privacidad
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms?.message && (
              <p className="mt-1.5 text-xs font-medium text-coral-600 dark:text-coral-400">
                {errors.acceptTerms.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
            Crear cuenta <ArrowRight className="size-4" aria-hidden />
          </Button>
        </form>
      </AuthCard>
    </>
  );
}
