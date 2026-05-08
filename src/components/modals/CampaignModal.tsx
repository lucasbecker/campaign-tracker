import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, ImagePlus, Trash2 } from 'lucide-react'
import { createCampaign, updateCampaign } from '../../lib/actions'
import type { Campaign } from '../../lib/db'

const schema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  startedAt: z.string().min(1, 'Informe a data'),
  description: z.string().max(500).optional(),
  status: z.enum(['active', 'inactive', 'finished']).optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  campaign?: Campaign
}

export default function CampaignModal({ open, onClose, campaign }: Props) {
  const today = new Date().toISOString().split('T')[0]
  const isEdit = !!campaign
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', startedAt: today, description: '', status: 'active' },
  })

  useEffect(() => {
    if (open) {
      reset(
        campaign
          ? { name: campaign.name, startedAt: campaign.startedAt, description: campaign.description ?? '', status: campaign.status }
          : { name: '', startedAt: today, description: '', status: 'active' }
      )
      setImageDataUrl(campaign?.imageDataUrl)
    }
  }, [open, campaign, reset, today])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImageDataUrl(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const onSubmit = async (data: FormData) => {
    const payload = {
      name: data.name,
      startedAt: data.startedAt,
      description: data.description || undefined,
      imageDataUrl,
    }
    if (isEdit && campaign) {
      await updateCampaign(campaign.id, { ...payload, status: data.status })
    } else {
      await createCampaign(payload)
    }
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between p-5 pb-4 border-b border-zinc-800 shrink-0">
          <h2 className="text-lg font-semibold text-zinc-100">
            {isEdit ? 'Editar campanha' : 'Nova campanha'}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto flex flex-col gap-4 p-5">
          {/* Image upload */}
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Imagem da campanha</label>
            {imageDataUrl ? (
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src={imageDataUrl}
                  alt="Capa da campanha"
                  className="w-full h-36 object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-zinc-950/60 opacity-0 hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 text-zinc-200 text-xs rounded-lg hover:bg-zinc-700 transition-colors"
                  >
                    <ImagePlus size={14} /> Trocar
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageDataUrl(undefined)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-900/80 text-red-300 text-xs rounded-lg hover:bg-red-900 transition-colors"
                  >
                    <Trash2 size={14} /> Remover
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-28 flex flex-col items-center justify-center gap-2 bg-zinc-800 border border-dashed border-zinc-700 rounded-xl text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 transition-colors"
              >
                <ImagePlus size={22} />
                <span className="text-xs">Clique para adicionar uma imagem</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Nome</label>
            <input
              {...register('name')}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              placeholder="Ex: A Maldição de Strahd"
            />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Descrição (opcional)</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors resize-none"
              placeholder="Uma breve descrição da campanha..."
            />
            {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Data de início</label>
            <input
              type="date"
              {...register('startedAt')}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
            />
            {errors.startedAt && <p className="text-xs text-red-400 mt-1">{errors.startedAt.message}</p>}
          </div>

          {isEdit && (
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Status</label>
              <select
                {...register('status')}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="active">Ativa</option>
                <option value="inactive">Inativa</option>
                <option value="finished">Encerrada</option>
              </select>
            </div>
          )}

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
