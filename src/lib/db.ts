import Dexie, { type Table } from 'dexie'

export interface Campaign {
  id: string
  name: string
  status: 'active' | 'inactive' | 'finished'
  startedAt: string
  createdAt: string
  description?: string
  imageDataUrl?: string
}

export interface Character {
  id: string
  campaignId: string
  playerName: string
  characterName: string
  xpInitial: number
  status: 'active' | 'dead' | 'removed'
  diedAt?: string
  createdAt: string
  imageDataUrl?: string
}

export interface Session {
  id: string
  campaignId: string
  sessionDate: string
  xpTotal: number
  summary?: string
  createdAt: string
}

export interface SessionParticipant {
  id: string
  sessionId: string
  characterId: string
  xpReceived: number
}

class CampaignDB extends Dexie {
  campaigns!: Table<Campaign>
  characters!: Table<Character>
  sessions!: Table<Session>
  session_participants!: Table<SessionParticipant>

  constructor() {
    super('CampaignTrackerDB')
    this.version(1).stores({
      campaigns: '++id, status, createdAt',
      characters: '++id, campaignId, status',
      sessions: '++id, campaignId, sessionDate',
      session_participants: '++id, sessionId, characterId',
    })
  }
}

export const db = new CampaignDB()
