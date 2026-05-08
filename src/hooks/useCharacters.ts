import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Character } from '../lib/db'

export interface CharacterEnriched extends Character {
  totalXp: number
}

export function useCharacters(campaignId: string): CharacterEnriched[] {
  return useLiveQuery(async () => {
    const characters = await db.characters.where('campaignId').equals(campaignId).toArray()

    return Promise.all(
      characters.map(async (ch) => {
        const participations = await db.session_participants
          .where('characterId').equals(ch.id)
          .toArray()
        const earnedXp = participations.reduce((sum, p) => sum + p.xpReceived, 0)
        return { ...ch, totalXp: ch.xpInitial + earnedXp }
      })
    )
  }, [campaignId]) ?? []
}
