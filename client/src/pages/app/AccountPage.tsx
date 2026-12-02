import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, KeyRound, Loader2, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import { formatDate, humanRole } from '@/lib/format';

export function AccountPage() {
  const { user, refresh } = useAuth();
  const { show } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    phone: user?.phone ?? '',
    avatarUrl: user?.avatarUrl ?? '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordFieldError, setPasswordFieldError] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfile({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      avatarUrl: user.avatarUrl ?? '',
    });
  }, [user]);

  if (!user) return null;

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      await api.patch('/auth/profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone || null,
        avatarUrl: profile.avatarUrl || null,
      });
      await refresh();
      show({ title: 'Perfil actualizado', tone: 'success' });
    } catch (error) {
      setProfileError(error instanceof ApiError ? error.message : 'No fue posible guardar los cambios.');
    } finally {
      setSavingProfile(false);
    }
  };

  const uploadAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProfileError('');
    try {
      const data = await api.upload<{ url: string }>('/uploads/image', file);
      setProfile((current) => ({ ...current, avatarUrl: data.url }));
      show({ title: 'Imagen cargada', description: 'Guarda los cambios para aplicarla.', tone: 'success' });
    } catch (error) {
      setProfileError(error instanceof ApiError ? error.message : 'No fue posible subir la imagen.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordFieldError('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordFieldError('Las contraseñas no coinciden.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      show({ title: 'Contraseña actualizada', description: 'Tu sesión continúa activa.', tone: 'success' });
    } catch (error) {
      if (error instanceof ApiError) {
        setPasswordError(error.message);
        if (error.details?.newPassword) setPasswordFieldError(error.details.newPassword[0]);
      } else {
        setPasswordError('No fue posible cambiar la contraseña.');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <Seo title="Mi cuenta — YUPPER" description="Gestiona tu perfil y seguridad." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Cuenta"
          title="Mi cuenta"
          description={
            user.role === 'DRIVER' && user.status === 'PENDING'
              ? 'Tu cuenta de repartidor está pendiente de aprobación administrativa. Podrás acceder a las solicitudes cuando sea aprobada.'
              : 'Actualiza tus datos personales y protege el acceso a tu cuenta.'
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Datos personales</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Esta información se utiliza para identificarte dentro de la plataforma.
              </p>
            </CardHeader>
            <CardBody>
              <form onSubmit={saveProfile} className="space-y-5" noValidate>
                {profileError && (
                  <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
                    {profileError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <Avatar
                    firstName={profile.firstName}
                    lastName={profile.lastName}
                    src={profile.avatarUrl || null}
                    size="xl"
                  />
                  <div>
                    <input
                      ref={fileInput}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={uploadAvatar}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInput.current?.click()}
                      loading={uploading}
                      leftIcon={uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
                    >
                      Cambiar foto
                    </Button>
                    <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG o WebP. Máximo 3 MB.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nombre"
                    value={profile.firstName}
                    onChange={(event) => setProfile((current) => ({ ...current, firstName: event.target.value }))}
                    required
                  />
                  <Input
                    label="Apellido"
                    value={profile.lastName}
                    onChange={(event) => setProfile((current) => ({ ...current, lastName: event.target.value }))}
                    required
                  />
                </div>

                <Input label="Correo electrónico" value={user.email} disabled leftIcon={<Mail className="size-4" />} />
                <Input
                  label="Teléfono"
                  type="tel"
                  value={profile.phone}
                  onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="Opcional"
                />

                <div className="flex justify-end">
                  <Button type="submit" loading={savingProfile}>
                    Guardar cambios
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Resumen de cuenta</h2>
              </CardHeader>
              <CardBody className="space-y-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Rol</span>
                  <Badge tone="info">{humanRole(user.role)}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Estado</span>
                  <Badge tone={user.status === 'ACTIVE' ? 'success' : 'warning'}>{user.status}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Miembro desde</span>
                  <span className="font-semibold text-navy-900 dark:text-white">{formatDate(user.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Último acceso</span>
                  <span className="font-semibold text-navy-900 dark:text-white">{formatDate(user.lastLoginAt, true)}</span>
                </div>
                <p className="flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                  Tu sesión está protegida mediante cookies httpOnly. Cambia tu contraseña si detectas actividad
                  sospechosa.
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <KeyRound className="size-4 text-coral-500" aria-hidden />
                <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Seguridad</h2>
              </CardHeader>
              <CardBody>
                <form onSubmit={changePassword} className="space-y-4" noValidate>
                  {passwordError && (
                    <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
                      {passwordError}
                    </p>
                  )}
                  <Input
                    label="Contraseña actual"
                    type="password"
                    autoComplete="current-password"
                    value={passwords.currentPassword}
                    onChange={(event) =>
                      setPasswords((current) => ({ ...current, currentPassword: event.target.value }))
                    }
                    required
                  />
                  <Input
                    label="Nueva contraseña"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.newPassword}
                    onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))}
                    hint="Mínimo 8 caracteres, una letra y un número."
                    required
                  />
                  <Input
                    label="Confirmar nueva contraseña"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.confirmPassword}
                    onChange={(event) =>
                      setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))
                    }
                    error={passwordFieldError}
                    required
                  />
                  <Button type="submit" variant="secondary" fullWidth loading={savingPassword}>
                    <UserRound className="size-4" aria-hidden /> Actualizar contraseña
                  </Button>
                </form>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
