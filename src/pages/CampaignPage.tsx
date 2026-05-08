import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, MoreVertical, UserPlus, CalendarPlus } from 'lucide-react'
import { useCampaign } from '../hooks/useCampaign'
import { useCharacters } from '../hooks/useCharacters'
import { useSessions } from '../hooks/useSessions'
import { removeCharacter, reviveCharacter } from '../lib/actions'
import CharacterCard from '../components/CharacterCard'
import SessionCard from '../components/SessionCard'
import CampaignModal from '../components/modals/CampaignModal'
import CharacterModal from '../components/modals/CharacterModal'
import ConfirmDeathModal from '../components/modals/ConfirmDeathModal'
import SessionModal from '../components/modals/SessionModal'
import type { CharacterEnriched } from '../hooks/useCharacters'

type Tab = 'characters' | 'sessions'

export default function CampaignPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const campaign = useCampaign(id!)
  const characters = useCharacters(id!)
  const sessions = useSessions(id!)

  const [tab, setTab] = useState<Tab>('characters')
  const [menuOpen, setMenuOpen] = useState(false)
  const [editCampaignOpen, setEditCampaignOpen] = useState(false)
  const [charModalOpen, setCharModalOpen] = useState(false)
  const [editingChar, setEditingChar] = useState<CharacterEnriched | undefined>()
  const [killingChar, setKillingChar] = useState<CharacterEnriched | null>(null)
  const [sessionModalOpen, setSessionModalOpen] = useState(false)

  if (campaign === null) {
    navigate('/')
    return null
  }

  const byXpThenName = (a: typeof characters[0], b: typeof characters[0]) =>
    b.totalXp - a.totalXp || a.characterName.localeCompare(b.characterName, 'pt-BR')

  const activeChars = characters.filter((c) => c.status === 'active').sort(byXpThenName)
  const inactiveChars = characters.filter((c) => c.status !== 'active').sort(byXpThenName)
  const sortedChars = [...activeChars, ...inactiveChars]

  return (
    <div className="max-w-lg mx-auto">
      {/* Hero image */}
      {campaign?.imageDataUrl ? (
        <div className="relative h-44 w-full">
          <img
            src={campaign.imageDataUrl}
            alt={campaign.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 to-zinc-950/80" />
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-zinc-200 hover:text-white transition-colors"
            >
              <ChevronLeft size={18} />
              <span className="text-sm">Voltar</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-zinc-200 hover:text-white transition-colors p-1"
              >
                <MoreVertical size={20} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg z-10 min-w-44 py-1"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <button
                    onClick={() => { setMenuOpen(false); setEditCampaignOpen(true) }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700 transition-colors"
                  >
                    Editar campanha
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-4 pb-3">
            <h1 className="text-2xl font-bold text-white drop-shadow">{campaign.name}</h1>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between px-4 pt-4 mb-2">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <ChevronLeft size={18} />
            <span className="text-sm">Voltar</span>
          </button>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-zinc-400 hover:text-zinc-100 transition-colors p-1"
            >
              <MoreVertical size={20} />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg z-10 min-w-44 py-1"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  onClick={() => { setMenuOpen(false); setEditCampaignOpen(true) }}
                  className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700 transition-colors"
                >
                  Editar campanha
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="px-4">
        {!campaign?.imageDataUrl && (
          <h1 className="text-xl font-semibold text-zinc-100 mb-1">{campaign?.name ?? '...'}</h1>
        )}

        {campaign?.description && (
          <p className="text-sm text-zinc-400 mt-2 mb-1">{campaign.description}</p>
        )}
      </div>

      <div className="px-4">
      <div className="flex gap-1 mb-6 mt-4 bg-zinc-900 rounded-lg p-1">
        <button
          onClick={() => setTab('characters')}
          className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${
            tab === 'characters' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Personagens
        </button>
        <button
          onClick={() => setTab('sessions')}
          className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${
            tab === 'sessions' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Sessões
        </button>
      </div>

      {tab === 'characters' && (
        <div>
          <button
            onClick={() => { setEditingChar(undefined); setCharModalOpen(true) }}
            className="flex items-center justify-center gap-2 w-full py-2.5 mb-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-sm rounded-lg transition-colors"
          >
            <UserPlus size={16} />
            Adicionar personagem
          </button>

          {sortedChars.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-8">Nenhum personagem ainda.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {sortedChars.map((ch) => (
                <CharacterCard
                  key={ch.id}
                  character={ch}
                  campaign={campaign!}
                  onEdit={(c) => { setEditingChar(c); setCharModalOpen(true) }}
                  onKill={(c) => setKillingChar(c)}
                  onRevive={(c) => reviveCharacter(c.id)}
                  onRemove={(c) => removeCharacter(c.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'sessions' && (
        <div>
          <button
            onClick={() => setSessionModalOpen(true)}
            className="flex items-center justify-center gap-2 w-full py-2.5 mb-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-sm rounded-lg transition-colors"
          >
            <CalendarPlus size={16} />
            Registrar sessão
          </button>

          {sessions.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-8">Nenhuma sessão registrada.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {sessions.map((s, i) => (
                <SessionCard key={s.id} session={s} index={sessions.length - i} />
              ))}
            </div>
          )}
        </div>
      )}

      <CampaignModal
        open={editCampaignOpen}
        onClose={() => setEditCampaignOpen(false)}
        campaign={campaign ?? undefined}
      />
      <CharacterModal
        open={charModalOpen}
        onClose={() => setCharModalOpen(false)}
        campaignId={id!}
        character={editingChar}
      />
      <ConfirmDeathModal
        open={!!killingChar}
        onClose={() => setKillingChar(null)}
        character={killingChar}
      />
      <SessionModal
        open={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        campaignId={id!}
      />
      </div>
    </div>
  )
}
