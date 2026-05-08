import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { SessionEnriched } from '../hooks/useSessions'

interface Props {
  session: SessionEnriched
  index: number
}

export default function SessionCard({ session, index }: Props) {
  const [expanded, setExpanded] = useState(false)
  const xpPerChar = session.participants.length > 0
    ? Math.floor(session.xpTotal / session.participants.length)
    : 0

  const dateStr = new Date(session.sessionDate + 'T00:00:00').toLocaleDateString('pt-BR')

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-medium text-zinc-100">#{index} · {dateStr}</p>
          <p className="text-sm text-zinc-400">
            {session.xpTotal.toLocaleString('pt-BR')} XP total · {xpPerChar.toLocaleString('pt-BR')} XP por personagem
          </p>
        </div>
        {session.summary && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-zinc-500 hover:text-zinc-200 transition-colors ml-2"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-2">
        {session.participants.map((p) => (
          <span
            key={p.character.id}
            className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-lg"
          >
            {p.character.characterName} · {p.xpReceived.toLocaleString('pt-BR')} XP
          </span>
        ))}
      </div>

      {expanded && session.summary && (
        <p className="text-sm text-zinc-400 mt-3 border-t border-zinc-800 pt-3 whitespace-pre-wrap">
          {session.summary}
        </p>
      )}
    </div>
  )
}
