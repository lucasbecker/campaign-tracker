import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Character, type Session } from '../lib/db'

export interface SessionEnriched extends Session {
  participants: Array<{ character: Character; xpReceived: number }>
}

export function useSessions(campaignId: string): SessionEnriched[] {
  return useLiveQuery(async () => {
    const sessions = await db.sessions
      .where('campaignId').equals(campaignId)
      .sortBy('sessionDate')

    const enriched = await Promise.all(
      sessions.map(async (s) => {
        const parts = await db.session_participants.where('sessionId').equals(s.id).toArray()
        const participants = await Promise.all(
          parts.map(async (p) => {
            const character = await db.characters.get(p.characterId)
            return { character: character!, xpReceived: p.xpReceived }
          })
        )
        return { ...s, participants: participants.filter((p) => p.character) }
      })
    )

    return enriched.reverse()
  }, [campaignId]) ?? []
}
