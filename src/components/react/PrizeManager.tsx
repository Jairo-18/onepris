import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useStore } from '@/lib/useStore';
import { createPrize, deletePrize, updatePrize } from '@/lib/prizes.service';
import { formatDate } from '@/lib/format';
import type { PeriodType, Prize } from '@/types';

/**
 * CRUD de premios sobre el store en memoria.
 *
 * La foto se lee con `FileReader` y se guarda como data URL — suficiente para
 * la demo. Con backend real subirías el archivo y guardarías la URL devuelta.
 */
export default function PrizeManager() {
  const prizes = useStore((s) => s.prizes);
  const [editing, setEditing] = useState<Prize | null>(null);
  const [preview, setPreview] = useState('');
  const [toast, setToast] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  // Al entrar en edición, precarga la foto actual en el previsualizador.
  useEffect(() => {
    setPreview(editing?.image ?? '');
  }, [editing]);

  function notify(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  function resetForm() {
    setEditing(null);
    setPreview('');
    formRef.current?.reset();
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const title = String(data.get('title') ?? '').trim();
    const description = String(data.get('description') ?? '').trim();
    const raffleDate = String(data.get('raffleDate') ?? '');
    const period = String(data.get('period') ?? 'mensual') as PeriodType;

    if (!title || !raffleDate) {
      notify('El nombre y la fecha del sorteo son obligatorios.');
      return;
    }

    // Sin foto elegida usamos un placeholder estable derivado del título.
    const image =
      preview || `https://picsum.photos/seed/${encodeURIComponent(title)}/640/480`;

    if (editing) {
      updatePrize(editing.id, { title, description, raffleDate, period, image });
      notify(`Premio "${title}" actualizado.`);
    } else {
      createPrize({ title, description, raffleDate, period, image, active: true });
      notify(`Premio "${title}" creado.`);
    }

    resetForm();
  }

  function handleDelete(prize: Prize) {
    if (!window.confirm(`¿Eliminar el premio "${prize.title}"? No se puede deshacer.`)) return;
    deletePrize(prize.id);
    if (editing?.id === prize.id) resetForm();
    notify(`Premio "${prize.title}" eliminado.`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      {/* ─── Formulario ─────────────────────────────────────────────────── */}
      <form ref={formRef} onSubmit={handleSubmit} className="card p-4 sm:p-5 lg:sticky lg:top-6">
        <h2 className="mb-5 font-display text-2xl leading-none tracking-wide text-ink">
          {editing ? 'EDITAR PREMIO' : 'NUEVO PREMIO'}
        </h2>

        <div className="space-y-4">
          <div>
            <span className="label">Foto del premio</span>
            <label
              htmlFor="prize-photo"
              className="grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-lg border-2 border-dashed border-line bg-surface-2 transition-colors hover:border-accent"
            >
              {preview ? (
                <img src={preview} alt="Vista previa" className="h-full w-full object-cover" />
              ) : (
                <span className="px-4 text-center text-xs text-dim">
                  Clic para subir una foto
                  <br />
                  (si la omites usamos una imagen genérica)
                </span>
              )}
            </label>
            <input
              id="prize-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          <div>
            <label className="label" htmlFor="prize-title">
              Nombre del premio
            </label>
            <input
              id="prize-title"
              name="title"
              className="input"
              placeholder="Combo Familiar Salchi"
              defaultValue={editing?.title ?? ''}
              key={`t${editing?.id ?? 'new'}`}
            />
          </div>

          <div>
            <label className="label" htmlFor="prize-desc">
              Descripción
            </label>
            <textarea
              id="prize-desc"
              name="description"
              rows={3}
              className="input resize-none"
              placeholder="Qué incluye el premio"
              defaultValue={editing?.description ?? ''}
              key={`d${editing?.id ?? 'new'}`}
            />
          </div>

          {/* Apilado en móvil: un input `date` no cabe en media columna de 360px */}
          <div className="grid gap-4 xs:grid-cols-2 xs:gap-3">
            <div>
              <label className="label" htmlFor="prize-date">
                Fecha del sorteo
              </label>
              <input
                id="prize-date"
                name="raffleDate"
                type="date"
                className="input"
                defaultValue={editing?.raffleDate ?? ''}
                key={`f${editing?.id ?? 'new'}`}
              />
            </div>
            <div>
              <label className="label" htmlFor="prize-period">
                Período
              </label>
              <select
                id="prize-period"
                name="period"
                className="input"
                defaultValue={editing?.period ?? 'mensual'}
                key={`p${editing?.id ?? 'new'}`}
              >
                <option value="mensual">Mensual</option>
                <option value="quincenal">Quincenal</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            {editing && (
              <button type="button" onClick={resetForm} className="btn-ghost flex-1">
                Cancelar
              </button>
            )}
            <button type="submit" className="btn-primary flex-1">
              {editing ? 'Guardar cambios' : 'Crear premio'}
            </button>
          </div>
        </div>
      </form>

      {/* ─── Grid de premios ────────────────────────────────────────────── */}
      <div>
        {toast && (
          <p className="mb-4 animate-pop rounded-lg border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-accent">
            {toast}
          </p>
        )}

        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-2xl leading-none tracking-wide text-ink">
            PREMIOS REGISTRADOS
          </h2>
          <span className="text-xs text-dim">{prizes.length} en total</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {prizes.map((prize) => (
            <article
              key={prize.id}
              className={`card overflow-hidden ${editing?.id === prize.id ? 'border-accent' : ''}`}
            >
              <img
                src={prize.image}
                alt={prize.title}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />

              <div className="p-4">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                    {prize.period}
                  </span>
                  {!prize.active && (
                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-dim">
                      Inactivo
                    </span>
                  )}
                </div>

                <h3 className="font-display text-lg leading-tight tracking-wide text-ink">
                  {prize.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                  {prize.description}
                </p>
                <p className="mt-2 text-[11px] text-dim">
                  Sorteo: {formatDate(prize.raffleDate)}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(prize);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="min-h-11 flex-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent sm:min-h-0"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(prize)}
                    className="min-h-11 flex-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition-colors hover:border-primary hover:text-primary sm:min-h-0"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {prizes.length === 0 && (
          <p className="card p-10 text-center text-sm text-muted">
            No hay premios registrados. Crea el primero con el formulario.
          </p>
        )}
      </div>
    </div>
  );
}
