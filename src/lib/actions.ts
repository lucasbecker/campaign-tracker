import { db, type Campaign, type Character } from './db'

export async function createCampaign(data: {
  name: string
  startedAt: string
  description?: string
  imageDataUrl?: string
}): Promise<string> {
  const id = crypto.randomUUID()
  await db.campaigns.add({
    id,
    name: data.name,
    status: 'active',
    startedAt: data.startedAt,
    createdAt: new Date().toISOString(),
    description: data.description,
    imageDataUrl: data.imageDataUrl,
  })
  return id
}

export async function updateCampaign(id: string, data: Partial<Campaign>): Promise<void> {
  await db.campaigns.update(id, data)
}

export async function createCharacter(data: {
  campaignId: string
  playerName: string
  characterName: string
  xpInitial: number
  imageDataUrl?: string
}): Promise<string> {
  const id = crypto.randomUUID()
  await db.characters.add({
    id,
    campaignId: data.campaignId,
    playerName: data.playerName,
    characterName: data.characterName,
    xpInitial: data.xpInitial,
    status: 'active',
    createdAt: new Date().toISOString(),
    imageDataUrl: data.imageDataUrl,
  })
  return id
}

export async function updateCharacter(id: string, data: Partial<Character>): Promise<void> {
  await db.characters.update(id, data)
}

export async function killCharacter(id: string, diedAt: string): Promise<void> {
  await db.characters.update(id, { status: 'dead', diedAt })
}

export async function reviveCharacter(id: string): Promise<void> {
  await db.characters.update(id, { status: 'active', diedAt: undefined })
}

export async function removeCharacter(id: string): Promise<void> {
  await db.characters.update(id, { status: 'removed' })
}

export async function createSession(data: {
  campaignId: string
  sessionDate: string
  xpTotal: number
  summary?: string
  participantIds: string[]
}): Promise<void> {
  const sessionId = crypto.randomUUID()
  const xpReceived = Math.floor(data.xpTotal / data.participantIds.length)

  await db.transaction('rw', db.sessions, db.session_participants, async () => {
    await db.sessions.add({
      id: sessionId,
      campaignId: data.campaignId,
      sessionDate: data.sessionDate,
      xpTotal: data.xpTotal,
      summary: data.summary,
      createdAt: new Date().toISOString(),
    })

    for (const characterId of data.participantIds) {
      await db.session_participants.add({
        id: crypto.randomUUID(),
        sessionId,
        characterId,
        xpReceived,
      })
    }
  })
}
