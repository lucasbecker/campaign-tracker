import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Campaign } from '../lib/db'

export function useCampaign(id: string): Campaign | undefined {
  return useLiveQuery(() => db.campaigns.get(id), [id])
}
