import { useState, useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { db, type Character } from '../../lib/db'
import { createSession } from '../../lib/actions'

const schema = z.object({
  sessionDate: z.string().min(1, 'Obrigatório'),
  xpTotal: z.number().min(1, 'Mínimo 1 XP'),
  summary: z.string().max(1000).optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  campaignId: string
}

export default function SessionModal({ open, onClose, campaignId }: Props) {
  const today = new Date().toISOString().split('T')[0]
  const [characters, setCharacters] = useState<Character[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { sessionDate: today, xpTotal: 0, summary: '' },
  })

  const xpTotal = useWatch({ control, name: 'xpTotal' }) || 0

  useEffect(() => {
    if (!open) return
    reset({ sessionDate: today, xpTotal: 0, summary: '' })
    db.characters
      .where('campaignId').equals(campaignId)
      .filter((c) => c.status === 'active')
      .toArray()
      .then((chars) => {
        setCharacters(chars)
        setSelected(new Set(chars.map((c) => c.id)))
      })
  }, [open, campaignId, reset, today])

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const xpPerChar = selected.size > 0 ? Math.floor(xpTotal / selected.size) : 0
  const remainder = selected.size > 0 ? xpTotal - xpPerChar * selected.size : 0

  const onSubmit = async (data: FormData) => {
    if (selected.size === 0) return
    await createSession({
      campaignId,
      sessionDate: data.sessionDate,
      xpTotal: data.xpTotal,
      summary: data.summary || undefined,
      participantIds: Array.from(selected),
    })
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 pb-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-100">Registrar sessão</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto">
          <div className="p-5 flex flex-col gap-4 border-b border-zinc-800">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Data</label>
              <input
                type="date"
                {...register('sessionDate')}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">XP total da sessão</label>
              <input
                type="number"
                {...register('xpTotal', { valueAsNumber: true })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
                min={1}
              />
              {errors.xpTotal && <p className="text-xs text-red-400 mt-1">{errors.xpTotal.message}</p>}
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Resumo (opcional)</label>
              <textarea
                {...register('summary')}
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors resize-none"
                placeholder="O que aconteceu nessa sessão?"
              />
            </div>
          </div>

          <div className="p-5 border-b border-zinc-800">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-zinc-200">
                Quem participou?
                <span className="text-zinc-500 font-normal ml-1">({selected.size} selecionado{selected.size !== 1 ? 's' : ''})</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(new Set(characters.map((c) => c.id)))}
                  className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  Nenhum
                </button>
              </div>
            </div>

            {characters.length === 0 ? (
              <p className="text-sm text-zinc-500">Nenhum personagem ativo.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {characters.map((ch) => (
                  <label key={ch.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.has(ch.id)}
                      onChange={() => toggle(ch.id)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    <span className="text-sm text-zinc-200">{ch.characterName}</span>
                    <span className="text-xs text-zinc-500">{ch.playerName}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 border-b border-zinc-800">
            <div className="bg-zinc-800 rounded-xl p-4">
              <p className="text-xl font-semibold text-amber-400 mb-2">
                XP por personagem: {xpPerChar.toLocaleString('pt-BR')}
              </p>
              {selected.size > 0 && (
                <div className="flex flex-col gap-1">
                  {characters.filter((c) => selected.has(c.id)).map((ch) => (
                    <p key={ch.id} className="text-xs text-zinc-400">
                      {ch.characterName}: +{xpPerChar.toLocaleString('pt-BR')} XP
                    </p>
                  ))}
                </div>
              )}
              {remainder > 0 && (
                <p className="text-xs text-zinc-400 mt-2">
                  {remainder} XP não distribuído(s) (arredondamento)
                </p>
              )}
            </div>
          </div>

          <div className="p-5 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={selected.size === 0}
              className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-medium transition-colors"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
