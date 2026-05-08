import { db } from './db'

interface BackupData {
  version: number
  exportedAt: string
  campaigns: unknown[]
  characters: unknown[]
  sessions: unknown[]
  session_participants: unknown[]
}

export async function exportToJSON(): Promise<void> {
  const [campaigns, characters, sessions, session_participants] = await Promise.all([
    db.campaigns.toArray(),
    db.characters.toArray(),
    db.sessions.toArray(),
    db.session_participants.toArray(),
  ])

  const data: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    campaigns,
    characters,
    sessions,
    session_participants,
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'campaign-tracker-backup.json'
  a.click()
  URL.revokeObjectURL(url)
}

export async function importFromJSON(file: File): Promise<void> {
  const text = await file.text()
  let data: BackupData

  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Arquivo JSON inválido.')
  }

  if (!data.version || !Array.isArray(data.campaigns) || !Array.isArray(data.characters)) {
    throw new Error('Estrutura do arquivo não reconhecida.')
  }

  await db.transaction('rw', db.campaigns, db.characters, db.sessions, db.session_participants, async () => {
    await db.campaigns.clear()
    await db.characters.clear()
    await db.sessions.clear()
    await db.session_participants.clear()

    if (data.campaigns.length) await db.campaigns.bulkAdd(data.campaigns as never[])
    if (data.characters.length) await db.characters.bulkAdd(data.characters as never[])
    if (data.sessions.length) await db.sessions.bulkAdd(data.sessions as never[])
    if (data.session_participants.length) await db.session_participants.bulkAdd(data.session_participants as never[])
  })
}
