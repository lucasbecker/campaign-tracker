import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import { killCharacter } from '../../lib/actions'
import type { CharacterEnriched } from '../../hooks/useCharacters'

interface Props {
  open: boolean
  onClose: () => void
  character: CharacterEnriched | null
}

export default function ConfirmDeathModal({ open, onClose, character }: Props) {
  const today = new Date().toISOString().split('T')[0]
  const { register, handleSubmit, reset } = useForm<{ diedAt: string }>({
    defaultValues: { diedAt: today },
  })

  useEffect(() => {
    if (open) reset({ diedAt: today })
  }, [open, reset, today])

  const onSubmit = async ({ diedAt }: { diedAt: string }) => {
    if (character) {
      await killCharacter(character.id, diedAt)
    }
    onClose()
  }

  if (!open || !character) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-zinc-100">
            Marcar {character.characterName} como morto
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1">Data da morte</label>
            <input
              type="date"
              {...register('diedAt')}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium transition-colors"
            >
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
