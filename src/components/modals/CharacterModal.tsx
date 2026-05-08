import { useEffect, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, ImagePlus, Trash2, User } from 'lucide-react'
import { createCharacter, updateCharacter } from '../../lib/actions'
import type { CharacterEnriched } from '../../hooks/useCharacters'

const schema = z.object({
  playerName: z.string().min(1, 'Obrigatório'),
  characterName: z.string().min(1, 'Obrigatório'),
  xpInitial: z.number().min(0, 'Mínimo 0'),
  imageDataUrl: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  campaignId: string
  character?: CharacterEnriched
}

export default function CharacterModal({ open, onClose, campaignId, character }: Props) {
  const isEdit = !!character
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, reset, control, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { playerName: '', characterName: '', xpInitial: 0, imageDataUrl: undefined },
  })

  const imageDataUrl = useWatch({ control, name: 'imageDataUrl' })

  useEffect(() => {
    if (open) {
      reset(
        character
          ? { playerName: character.playerName, characterName: character.characterName, xpInitial: character.xpInitial, imageDataUrl: character.imageDataUrl }
          : { playerName: '', characterName: '', xpInitial: 0, imageDataUrl: undefined }
      )
    }
  }, [open, character, reset])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setValue('imageDataUrl', reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const onSubmit = async (data: FormData) => {
    if (isEdit && character) {
      await updateCharacter(character.id, {
        playerName: data.playerName,
        characterName: data.characterName,
        xpInitial: data.xpInitial,
        imageDataUrl: data.imageDataUrl,
      })
    } else {
      await createCharacter({ campaignId, playerName: data.playerName, characterName: data.characterName, xpInitial: data.xpInitial, imageDataUrl: data.imageDataUrl })
    }
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between p-5 pb-4 border-b border-zinc-800 shrink-0">
          <h2 className="text-lg font-semibold text-zinc-100">
            {isEdit ? 'Editar personagem' : 'Novo personagem'}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {imageDataUrl ? (
                <img src={imageDataUrl} alt="Avatar" className="w-28 h-28 rounded-xl object-cover" />
              ) : (
                <div className="w-28 h-28 rounded-xl bg-zinc-800 border border-dashed border-zinc-700 flex items-center justify-center text-zinc-600">
                  <User size={32} />
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg transition-colors"
              >
                <ImagePlus size={15} />
                {imageDataUrl ? 'Trocar imagem' : 'Adicionar imagem'}
              </button>
              {imageDataUrl && (
                <button
                  type="button"
                  onClick={() => setValue('imageDataUrl', undefined)}
                  className="flex items-center gap-2 px-3 py-1.5 text-red-400 hover:text-red-300 text-sm transition-colors"
                >
                  <Trash2 size={15} />
                  Remover
                </button>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Nome do jogador</label>
            <input
              {...register('playerName')}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              placeholder="Ex: João"
            />
            {errors.playerName && <p className="text-xs text-red-400 mt-1">{errors.playerName.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Nome do personagem</label>
            <input
              {...register('characterName')}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              placeholder="Ex: Thorin Pé-de-Pedra"
            />
            {errors.characterName && <p className="text-xs text-red-400 mt-1">{errors.characterName.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">XP inicial</label>
            <input
              type="number"
              {...register('xpInitial', { valueAsNumber: true })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              min={0}
            />
            <p className="text-xs text-zinc-500 mt-1">
              Use 0 se começa do nível 1. Informe outro valor se entrou na campanha já com progressão.
            </p>
            {errors.xpInitial && <p className="text-xs text-red-400 mt-1">{errors.xpInitial.message}</p>}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium transition-colors"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
