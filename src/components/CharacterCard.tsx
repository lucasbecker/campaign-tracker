import { useState } from 'react'
import { MoreVertical, Skull, User } from 'lucide-react'
import { getLevel } from '../lib/xp'
import XpProgressBar from './XpProgressBar'
import type { CharacterEnriched } from '../hooks/useCharacters'
import type { Campaign } from '../lib/db'

interface Props {
  character: CharacterEnriched
  campaign: Campaign
  onEdit: (ch: CharacterEnriched) => void
  onKill: (ch: CharacterEnriched) => void
  onRevive: (ch: CharacterEnriched) => void
  onRemove: (ch: CharacterEnriched) => void
}

export default function CharacterCard({ character, onEdit, onKill, onRevive, onRemove }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isDead = character.status === 'dead'
  const isRemoved = character.status === 'removed'
  const inactive = isDead || isRemoved

  return (
    <div className={`bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex gap-3 ${inactive ? 'opacity-50' : ''}`}>
      {/* Avatar */}
      <div className="shrink-0">
        {character.imageDataUrl ? (
          <img
            src={character.imageDataUrl}
            alt={character.characterName}
            className="w-28 h-28 rounded-lg object-cover"
          />
        ) : (
          <div className="w-28 h-28 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-600">
            <User size={32} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-1">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-zinc-100">{character.characterName}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-900/50 text-amber-400">
                Nível {getLevel(character.totalXp)}
              </span>
              {isDead && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-900/50 text-red-400 flex items-center gap-1">
                  <Skull size={10} /> Morto
                </span>
              )}
              {isRemoved && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                  Removido
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-400">{character.playerName}</p>
          </div>

          {!isRemoved && (
            <div className="relative ml-1">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-zinc-500 hover:text-zinc-200 transition-colors p-1"
              >
                <MoreVertical size={16} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg z-10 min-w-36 py-1"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  {isDead ? (
                    <button
                      onClick={() => { setMenuOpen(false); onRevive(character) }}
                      className="w-full text-left px-3 py-2 text-sm text-green-400 hover:bg-zinc-700 transition-colors"
                    >
                      Reviver
                    </button>
                  ) : (
                    <button
                      onClick={() => { setMenuOpen(false); onKill(character) }}
                      className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-zinc-700 transition-colors"
                    >
                      Matar
                    </button>
                  )}
                  
                  <button
                    onClick={() => { setMenuOpen(false); onEdit(character) }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700 transition-colors"
                  >
                    Editar
                  </button>
                  
                  <button
                    onClick={() => { setMenuOpen(false); onRemove(character) }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-700 transition-colors"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <XpProgressBar xp={character.totalXp} />
        <p className="text-xs text-zinc-500 mt-1">
          {character.totalXp.toLocaleString('pt-BR')} XP total
        </p>
      </div>
    </div>
  )
}
