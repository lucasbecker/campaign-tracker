import { useNavigate } from 'react-router-dom'
import type { CampaignEnriched } from '../hooks/useCampaigns'

interface Props {
  campaign: CampaignEnriched
}

export default function CampaignCard({ campaign }: Props) {
  const navigate = useNavigate()

  const lastSessionText = campaign.lastSessionDate
    ? new Date(campaign.lastSessionDate + 'T00:00:00').toLocaleDateString('pt-BR')
    : 'Ainda sem sessões'

  return (
    <button
      onClick={() => navigate(`/campaign/${campaign.id}`)}
      className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors"
    >
      {campaign.imageDataUrl && (
        <div className="relative h-28 w-full">
          <img
            src={campaign.imageDataUrl}
            alt={campaign.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/90 to-transparent" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-zinc-100">{campaign.name}</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full shrink-0 ml-2 ${
              campaign.status === 'active'
                ? 'bg-green-900/50 text-green-400'
                : campaign.status === 'inactive'
                ? 'bg-yellow-900/50 text-yellow-400'
                : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {campaign.status === 'active' ? 'Ativa' : campaign.status === 'inactive' ? 'Inativa' : 'Encerrada'}
          </span>
        </div>
        <p className="text-sm text-zinc-400">
          {campaign.activeCharacterCount} personagem(ns) ativo(s) · {campaign.sessionCount} sessão(ões)
        </p>
        <p className="text-xs text-zinc-500 mt-1">Última sessão: {lastSessionText}</p>
      </div>
    </button>
  )
}
