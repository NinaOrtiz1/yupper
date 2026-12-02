import { QRCodeSVG } from 'qrcode.react';
import { Check, Download, Play, QrCode, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appStoreDriverReady, appStoreReady, siteConfig } from '@/config/site';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { useContent } from '@/hooks/usePublicData';

const applications = [
  {
    id: 'app-clientes',
    audience: 'Clientes',
    title: 'YUPPER para clientes',
    url: siteConfig.googlePlayUrl,
    ready: appStoreReady,
    icon: '/assets/brand/icon.png',
    packageId: 'com.yupper.user',
  },
  {
    id: 'app-socios',
    audience: 'Socios',
    title: 'YUPPER para socios',
    url: siteConfig.googlePlayDriverUrl,
    ready: appStoreDriverReady,
    icon: '/assets/brand/driver-icon.png',
    packageId: 'com.yupper.partner',
  },
];

export function DownloadCard({ compact = false }: { compact?: boolean }) {
  const { content } = useContent();
  const download = content.download;
  const compatibility = download?.compatibility ?? [
    'Los botones y códigos QR aparecen cuando hay un enlace oficial válido configurado.',
    'Elige la aplicación que corresponde a tu tipo de cuenta.',
  ];

  return (
    <div className="grid items-center gap-8 rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-card backdrop-blur-xl sm:p-8 lg:grid-cols-[1fr_auto] lg:p-10">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="neutral">Aplicaciones Android</Badge>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Enlaces y códigos QR oficiales
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          {download?.title ?? 'Lleva YUPPER contigo'}
        </h3>
        <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300">
          Elige la aplicación correspondiente a tu cuenta. También puedes escanear su código QR para abrir
          la ficha original de Google Play.
        </p>
        <ul className="mt-5 space-y-2.5">
          {compatibility.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
              <Check className="mt-0.5 size-4 shrink-0 text-cyan-300" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {applications.map((application) => application.ready ? (
            <a
              key={application.packageId}
              href={application.url}
              target="_blank"
              rel="noreferrer noopener"
              className={buttonStyles({ variant: 'primary', size: 'md' })}
            >
              <Play className="size-4 fill-current" aria-hidden />
              Descargar para {application.audience}
            </a>
          ) : (
            <button
              key={application.packageId}
              type="button"
              disabled
              className={buttonStyles({ variant: 'primary', size: 'md' })}
              title="El enlace oficial de Google Play no está configurado para esta aplicación"
            >
              <Play className="size-4" aria-hidden />
              Próximamente para {application.audience}
            </button>
          ))}
          <Link to="/app" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            <Smartphone className="size-4" aria-hidden /> Usar YUPPER
          </Link>
        </div>
      </div>

      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {applications.map((application) => (
            <div
              key={application.packageId}
              id={application.id}
              className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 text-center backdrop-blur-xl"
            >
              <p className="mb-3 text-sm font-bold text-white">{application.title}</p>
              <div className="mx-auto w-fit rounded-xl bg-white p-3">
                {application.ready ? (
                  <QRCodeSVG
                    value={application.url}
                    size={144}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#252525"
                    marginSize={1}
                    title={`Código QR ${application.title} en Google Play (${application.packageId})`}
                  />
                ) : (
                  <div className="flex size-36 flex-col items-center justify-center rounded-lg border border-dashed border-navy-200 bg-navy-50/60 text-center">
                    <img
                      src={application.icon}
                      alt=""
                      className="size-14 rounded-xl"
                      width={56}
                      height={56}
                    />
                    <p className="mt-2 max-w-[120px] text-[10px] font-bold uppercase tracking-wide text-navy-600">
                      QR no configurado
                    </p>
                  </div>
                )}
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-white/80">
                <QrCode className="size-3.5" aria-hidden />
                {application.ready ? 'Escanea para abrir Google Play' : 'Próximamente'}
              </p>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400">
                <Download className="size-3.5" aria-hidden />
                {application.packageId}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
