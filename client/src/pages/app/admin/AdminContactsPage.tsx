import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Check, Mail, MessageSquare, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/context/ToastContext';
import { api, queryString } from '@/lib/api';
import { formatDate } from '@/lib/format';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'ARCHIVED';
  createdAt: string;
}

interface ContactsResponse {
  messages: ContactMessage[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

export function AdminContactsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { show } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['admin', 'contacts', { status, page }],
    queryFn: () =>
      api.get<ContactsResponse>(
        `/admin/contacts${queryString({ status: status || undefined, page, pageSize: 10 })}`,
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: ContactMessage['status'] }) =>
      api.patch(`/admin/contacts/${id}`, { status: next }),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'contacts'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      show({
        title:
          variables.next === 'READ'
            ? 'Mensaje marcado como leído'
            : variables.next === 'ARCHIVED'
              ? 'Mensaje archivado'
              : 'Mensaje restaurado',
        tone: 'success',
      });
    },
    onError: () => show({ title: 'No fue posible actualizar el mensaje', tone: 'error' }),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Contactos — Administración YUPPER" description="Revisa los mensajes de contacto." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Contenido"
          title="Mensajes de contacto"
          description="Revisa y organiza las consultas enviadas desde el formulario público."
        />

        <Tabs
          ariaLabel="Filtrar mensajes"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          items={[
            { value: '', label: 'Todos' },
            { value: 'NEW', label: 'Nuevos' },
            { value: 'READ', label: 'Leídos' },
            { value: 'ARCHIVED', label: 'Archivados' },
          ]}
        />

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <Card key={item}>
                <CardBody>
                  <Skeleton className="h-20 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.messages.length ? (
          <EmptyState
            icon={<MessageSquare className="size-6" />}
            title="No hay mensajes"
            description={status ? 'Prueba con otro filtro.' : 'Las consultas del formulario aparecerán aquí.'}
          />
        ) : (
          <div className="space-y-3">
            {data.messages.map((message) => (
              <Card
                key={message.id}
                className={
                  message.status === 'NEW'
                    ? 'border-coral-200/80 dark:border-coral-500/25'
                    : undefined
                }
              >
                <CardBody>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">
                          {message.subject}
                        </h2>
                        <StatusBadge status={message.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {message.name} ·{' '}
                        <a href={`mailto:${message.email}`} className="hover:underline">
                          {message.email}
                        </a>{' '}
                        · {formatDate(message.createdAt, true)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {message.status === 'NEW' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: message.id, next: 'READ' })}
                          leftIcon={<Check className="size-4" />}
                        >
                          Leído
                        </Button>
                      )}
                      {message.status !== 'ARCHIVED' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: message.id, next: 'ARCHIVED' })}
                          leftIcon={<Archive className="size-4" />}
                        >
                          Archivar
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: message.id, next: 'READ' })}
                          leftIcon={<RotateCcw className="size-4" />}
                        >
                          Restaurar
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                    {message.message}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Mail className="size-3.5" aria-hidden /> Responde directamente al correo del remitente.
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>
    </>
  );
}
