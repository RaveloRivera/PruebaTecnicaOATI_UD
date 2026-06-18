import { useState } from 'react'
import { Check, Pencil, X } from 'lucide-react'

interface MatchScoreCellProps {
  golesLocal: number
  golesVisitante: number
  canEdit: boolean
  isSaving: boolean
  onSave: (golesLocal: number, golesVisitante: number) => Promise<void> | void
}

export function MatchScoreCell({ golesLocal, golesVisitante, canEdit, isSaving, onSave }: MatchScoreCellProps) {
  const [editing, setEditing] = useState(false)
  const [local, setLocal] = useState(golesLocal)
  const [visitante, setVisitante] = useState(golesVisitante)

  function startEditing() {
    setLocal(golesLocal)
    setVisitante(golesVisitante)
    setEditing(true)
  }

  async function handleSave() {
    await onSave(Math.max(0, local), Math.max(0, visitante))
    setEditing(false)
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-lg bg-surface-950/70 px-3 py-1.5 ring-1 ring-surface-700">
          <span className="font-mono text-lg font-bold tabular-nums text-surface-50">{golesLocal}</span>
          <span className="text-surface-600">–</span>
          <span className="font-mono text-lg font-bold tabular-nums text-surface-50">{golesVisitante}</span>
        </div>
        {canEdit && (
          <button
            onClick={startEditing}
            aria-label="Editar marcador"
            className="rounded-md p-1 text-surface-400 hover:bg-surface-700 hover:text-surface-100"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        min={0}
        value={local}
        onChange={(e) => setLocal(Number(e.target.value))}
        className="w-14 rounded-md border border-surface-600 bg-surface-900 px-2 py-1 text-sm text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
      />
      <span className="text-surface-400">-</span>
      <input
        type="number"
        min={0}
        value={visitante}
        onChange={(e) => setVisitante(Number(e.target.value))}
        className="w-14 rounded-md border border-surface-600 bg-surface-900 px-2 py-1 text-sm text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
      />
      <button
        onClick={handleSave}
        disabled={isSaving}
        aria-label="Guardar marcador"
        className="rounded-md p-1 text-brand-400 hover:bg-surface-700 disabled:opacity-50"
      >
        <Check className="h-4 w-4" />
      </button>
      <button
        onClick={() => setEditing(false)}
        disabled={isSaving}
        aria-label="Cancelar edición"
        className="rounded-md p-1 text-surface-400 hover:bg-surface-700 disabled:opacity-50"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
