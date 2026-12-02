import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';

interface BroadcastForm {
  title: string;
  body: string;
  role: '' | 'CUSTOMER' | 'DRIVER' | 'MERCHANT' | 'EDITOR' | 'ADMIN';
}

const emptyForm: BroadcastForm = { title: '', body: '', role: '' };

export function AdminNotificationsPage() {
  const { show } = useToast();
  const [form, setForm] = useState<BroadcastForm>(emptyForm);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState<number | null>(null);

  const send = useMutation({
    mutationFn: () =>
      api.post<{ recipients: number }>('/admin/notifications', {
        title: form.title,
        body: form.body,
        role: form.role || undefined,
      }),
    onSuccess: (data) => {
      setSentTo(data.recipients);
      setForm(emptyForm);
      show({ title: `Notificación enviada a ${data.recipients} usuarios`, tone: 'success' });
    },
    onError: (mutationError) =>
      setError(mutationError instanceof ApiError ? mutationError.message : 'No fue posible enviar la notificación.'),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSentTo(null);
    if (form.title.trim().length < 3) return setError('Ingresa un título de al menos 3 caracteres.');
    if (form.body.trim().length < 3) return setError('Ingresa un mensaje.');
    send.mutate();
  };

  return (
    <>
      <Seo title="Notificar — Administración YUPPER" description="Envía notificaciones a usuarios." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Control"
          title="Enviar notificación"
          description="Comunica avisos a todos los usuarios activos o a un rol específico."
        />

        <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">Nuevo aviso</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Se creará una notificación para cada destinatario activo.
              </p>
            </CardHeader>
            <CardBody>
              <form onSubmit={submit} className="space-y-4" noValidate>
                {error && (
                  <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
                    {error}
                  </p>
                )}
                {sentTo !== null && (
                  <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    Enviada correctamente a {sentTo} {sentTo === 1 ? 'usuario' : 'usuarios'}.
                  </p>
                )}
                <Input
                  label="Título"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  maxLength={120}
                  required
                />
                <Textarea
                  label="Mensaje"
                  value={form.body}
                  onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                  maxLength={1000}
                  hint={`${form.body.length}/1000 caracteres`}
                  required
                />
                <Select
                  label="Destinatarios"
                  value={form.role}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, role: event.target.value as BroadcastForm['role'] }))
                  }
                >
                  <option value="">Todos los usuarios activos</option>
                  <option value="CUSTOMER">Clientes</option>
                  <option value="DRIVER">Repartidores</option>
                  <option value="MERCHANT">Comercios</option>
                  <option value="EDITOR">Editores</option>
                  <option value="ADMIN">Administradores</option>
                </Select>
                <div className="flex justify-end">
                  <Button type="submit" loading={send.isPending} leftIcon={<Send className="size-4" />}>
                    Enviar notificación
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          <Card className="bg-navy-900 text-white dark:bg-ink-800">
            <CardBody>
              <h2 className="font-display text-base font-bold">Buenas prácticas</h2>
              <ul className="mt-3 space-y-3 text-xs leading-5 text-slate-300">
                <li>· Usa títulos concretos y un mensaje breve.</li>
                <li>· Dirige el aviso solo al rol que necesita la información.</li>
                <li>· Evita enviar avisos duplicados o promociones no verificadas.</li>
                <li>· Las notificaciones no se pueden eliminar masivamente desde este panel.</li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
