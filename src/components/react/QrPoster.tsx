import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** Ruta a la que apunta el QR: abre el formulario de registro directamente. */
const REGISTER_PATH = '/login?registro=1';

/**
 * Genera el QR de registro en el cliente y arma el cartel imprimible.
 *
 * La URL se construye con `window.location.origin` para que el mismo código
 * funcione en local (`localhost:4321`) y en producción sin recompilar.
 */
export default function QrPoster() {
  const [dataUrl, setDataUrl] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    const full = `${window.location.origin}${REGISTER_PATH}`;
    setUrl(full);

    QRCode.toDataURL(full, {
      width: 720,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: { dark: '#0b0a09', light: '#ffffff' },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, []);

  function download() {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'salchi-one-pris-qr.png';
    a.click();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Cartel para pegar en el local */}
      {/* Paddings anidados (card + cartel): en móvil se comían el ancho útil */}
      <div className="card p-4 sm:p-6">
        <div
          id="qr-poster"
          className="mx-auto max-w-sm rounded-2xl border border-line bg-[#0b0a09] p-5 text-center sm:p-8"
        >
          <img
            src="/logo.png"
            alt="Salchi One Pris"
            width="80"
            height="80"
            className="mx-auto h-20 w-20 rounded-full object-cover"
          />

          <h2 className="mt-4 font-display text-3xl leading-none tracking-wide text-ink">
            ESCANEA Y GANA
          </h2>
          <p className="mt-2 text-sm text-muted">
            Regístrate, acumula puntos y participa en el sorteo.
          </p>

          <div className="mx-auto mt-6 w-full max-w-[240px] rounded-xl bg-white p-3">
            {dataUrl ? (
              <img src={dataUrl} alt={`Código QR de registro: ${url}`} className="w-full" />
            ) : (
              <div className="aspect-square w-full animate-pulse rounded bg-neutral-200" />
            )}
          </div>

          <p className="mt-5 font-display text-xl leading-none tracking-wide text-accent">
            SALCHI ONE PRIS
          </p>
          <p className="mt-1 break-all text-[10px] text-dim">{url}</p>
        </div>

        <div className="no-print mt-6 grid gap-3 xs:grid-cols-2 sm:flex sm:flex-wrap sm:justify-center">
          <button type="button" onClick={download} className="btn-primary" disabled={!dataUrl}>
            <DownloadIcon />
            Descargar PNG
          </button>
          <button type="button" onClick={() => window.print()} className="btn-ghost">
            <PrintIcon />
            Imprimir cartel
          </button>
        </div>
      </div>

      {/* Instrucciones */}
      <div className="no-print space-y-6">
        <section className="card p-5">
          <h3 className="mb-4 font-display text-2xl leading-none tracking-wide text-ink">
            CÓMO USARLO
          </h3>
          <ol className="space-y-4">
            {[
              'Descarga o imprime el cartel de la izquierda.',
              'Pégalo en la caja, en el mostrador o en el empaque.',
              'El cliente lo escanea con la cámara de su celular.',
              'Llega directo al formulario de registro, ya sin buscar nada.',
              'Cuando pague, búscalo en “Usuarios” y súmale los puntos.',
            ].map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-sm leading-none text-accent">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-muted">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card p-5">
          <h3 className="mb-2 text-sm font-semibold text-ink">Enlace del código</h3>
          <p className="break-all rounded-lg bg-surface-2 px-3 py-2.5 text-xs text-muted">
            {url || '…'}
          </p>
          <a
            href={REGISTER_PATH}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-xs text-accent hover:underline"
          >
            Abrir el registro en otra pestaña →
          </a>
        </section>
      </div>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12M7 11l5 5 5-5M4 20h16" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9V3h12v6" />
      <rect x="3" y="9" width="18" height="7" rx="1" />
      <path d="M6 14h12v7H6z" />
    </svg>
  );
}
