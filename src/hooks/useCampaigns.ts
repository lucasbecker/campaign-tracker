import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'

export interface CampaignEnriched {
  id: string
  name: string
  status: 'active' | 'inactive' | 'finished'
  startedAt: string
  createdAt: string
  description?: string
  imageDataUrl?: string
  sessionCount: number
  activeCharacterCount: number
  lastSessionDate?: string
}

export function useCampaigns(): CampaignEnriched[] {
  return useLiveQuery(async () => {
    const campaigns = await db.campaigns.toArray()

    const enriched = await Promise.all(
      campaigns.map(async (c) => {
        const sessions = await db.sessions.where('campaignId').equals(c.id).toArray()
        const activeCharacterCount = await db.characters
          .where('campaignId').equals(c.id)
          .filter((ch) => ch.status === 'active')
          .count()

        const lastSession = sessions.sort((a, b) =>
          b.sessionDate.localeCompare(a.sessionDate)
        )[0]

        return {
          ...c,
          sessionCount: sessions.length,
          activeCharacterCount,
          lastSessionDate: lastSession?.sessionDate,
        }
      })
    )

    return enriched.sort((a, b) => {
      const aDate = a.lastSessionDate ?? a.createdAt
      const bDate = b.lastSessionDate ?? b.createdAt
      return bDate.localeCompare(aDate)
    })
  }, []) ?? []
}
