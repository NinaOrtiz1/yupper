import { QRCodeSVG } from 'qrcode.react';
import { Check, Download, Play, QrCode, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appStoreReady, siteConfig } from '@/config/site';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { useContent } from '@/hooks/usePublicData';

export function DownloadCard({ compact = false }: { compact?: boolean }) {
  const { content } = useContent();
  const download = content.download;
  const compatibility = download?.compatibility ?? [
    'Aplicación Android en preparación.',
    'Requisitos mínimos oficiales pendientes de confirmación.',
  ];

  return (
    <div className="grid items-center gap-8 rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-card backdrop-blur-xl sm:p-8 lg:grid-cols-[1fr_auto] lg:p-10">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={appStoreReady ? 'success' : 'warning'} dot>
            {appStoreReady ? 'Disponible en Google Play' : 'Próximamente disponible'}
          </Badge>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Aplicación Android
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          {download?.title ?? 'Lleva YUPPER contigo'}
        </h3>
        <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300">
          Accede a la experiencia YUPPER desde tu teléfono cuando la aplicación esté disponible. Mientras
          tanto, puedes utilizar todas las funciones web desde cualquier dispositivo.
        </p>
        <ul className="mt-5 space-y-2.5">
          {compatibility.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
              <Check className="mt-0.5 size-4 shrink-0 text-cyan-300" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          {appStoreReady ? (
            <a
              href={siteConfig.googlePlayUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={buttonStyles({ variant: 'primary', size: 'md' })}
            >
              <Play className="size-4 fill-current" aria-hidden /> Descargar en Google Play
            </a>
          ) : (
            <button
              type="button"
              disabled
              className={buttonStyles({ variant: 'primary', size: 'md' })}
              title="El enlace de Google Play aún no está configurado"
            >
              <Play className="size-4" aria-hidden /> Descargar en Google Play
            </button>
          )}
          <Link to="/app" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            <Smartphone className="size-4" aria-hidden /> Usar YUPPER
          </Link>
        </div>
        {!appStoreReady && (
          <p className="mt-3 text-xs text-slate-400">
            El código QR se generará automáticamente cuando se configure una URL válida de Google Play.
          </p>
        )}
      </div>

      {!compact && (
        <div className="flex items-center justify-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-cyan-500/30 to-coral-500/20 blur-2xl" aria-hidden />
            <div className="relative rounded-[2rem] border border-white/15 bg-white/[0.08] p-4 backdrop-blur-xl">
              <div className="rounded-2xl bg-white p-4 shadow-2xl">
                {appStoreReady ? (
                  <>
                    <QRCodeSVG
                      value={siteConfig.googlePlayUrl}
                      size={168}
                      level="M"
                      bgColor="#ffffff"
                      fgColor="#252525"
                      marginSize={1}
                      title="Código QR para descargar YUPPER en Google Play"
                    />
                    <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-navy-700">
                      <QrCode className="size-3.5" aria-hidden /> Escanea para descargar
                    </p>
                  </>
                ) : (
                  <div className="flex size-[168px] flex-col items-center justify-center rounded-xl border border-dashed border-navy-200 bg-navy-50/60 text-center">
                    <img
                      src="/assets/brand/icon.png"
                      alt=""
                      className="size-16 rounded-2xl"
                      width={64}
                      height={64}
                    />
                    <p className="mt-3 max-w-[130px] text-[11px] font-bold uppercase tracking-wide text-navy-600">
                      QR disponible al publicar la app
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 px-1">
                <div>
                  <p className="text-xs font-bold text-white">Aplicación YUPPER</p>
                  <p className="text-[10px] text-slate-400">Android · Próximamente</p>
                </div>
                <Download className="size-4 text-cyan-300" aria-hidden />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
