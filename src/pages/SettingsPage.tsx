import { useRef, useState } from 'react'
import { Download, Upload, Trash2, CheckCircle, AlertCircle } from 'lucide-react'
import { exportToJSON, importFromJSON } from '../lib/export'
import { db } from '../lib/db'

type FeedbackState = { type: 'success' | 'error'; message: string } | null

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState<FeedbackState>(null)
  const [confirmImport, setConfirmImport] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)

  const handleExport = async () => {
    try {
      await exportToJSON()
      setFeedback({ type: 'success', message: 'Backup exportado com sucesso.' })
    } catch {
      setFeedback({ type: 'error', message: 'Erro ao exportar.' })
    }
    setTimeout(() => setFeedback(null), 3000)
  }

  const handleReset = async () => {
    setConfirmReset(false)
    try {
      await db.transaction('rw', db.campaigns, db.characters, db.sessions, db.session_participants, async () => {
        await db.campaigns.clear()
        await db.characters.clear()
        await db.sessions.clear()
        await db.session_participants.clear()
      })
      setFeedback({ type: 'success', message: 'Dados apagados com sucesso.' })
    } catch {
      setFeedback({ type: 'error', message: 'Erro ao apagar os dados.' })
    }
    setTimeout(() => setFeedback(null), 3000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPendingFile(file)
    setConfirmImport(true)
    e.target.value = ''
  }

  const handleConfirmImport = async () => {
    if (!pendingFile) return
    setConfirmImport(false)
    try {
      await importFromJSON(pendingFile)
      setFeedback({ type: 'success', message: 'Dados importados com sucesso.' })
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Erro ao importar.' })
    }
    setPendingFile(null)
    setTimeout(() => setFeedback(null), 3000)
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <h1 className="text-xl font-semibold text-zinc-100 mb-6">Configurações</h1>

      <section className="mb-8">
        <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Dados</h2>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl divide-y divide-zinc-800">
          <button
            onClick={handleExport}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/50 transition-colors rounded-t-xl"
          >
            <Download size={18} className="text-zinc-400" />
            <div>
              <p className="text-sm text-zinc-200">Exportar backup</p>
              <p className="text-xs text-zinc-500">Baixa todos os dados como JSON</p>
            </div>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/50 transition-colors"
          >
            <Upload size={18} className="text-zinc-400" />
            <div>
              <p className="text-sm text-zinc-200">Importar backup</p>
              <p className="text-xs text-zinc-500">Substitui todos os dados pelo arquivo JSON</p>
            </div>
          </button>
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/50 transition-colors rounded-b-xl"
          >
            <Trash2 size={18} className="text-red-500" />
            <div>
              <p className="text-sm text-red-400">Resetar dados</p>
              <p className="text-xs text-zinc-500">Apaga todas as campanhas, personagens e sessões</p>
            </div>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
      </section>

      {feedback && (
        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm mb-4 ${
          feedback.type === 'success'
            ? 'bg-green-900/30 text-green-400 border border-green-900'
            : 'bg-red-900/30 text-red-400 border border-red-900'
        }`}>
          {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {feedback.message}
        </div>
      )}

      <section>
        <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">Sobre</h2>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
          <p className="text-sm text-zinc-200">Campaign Tracker</p>
          <p className="text-xs text-zinc-500">Versão 1.0.0</p>
          <p className="text-xs text-zinc-500 mt-1">Acompanhe suas campanhas de D&D</p>
        </div>
      </section>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h3 className="font-semibold text-zinc-100 mb-2">Resetar todos os dados?</h3>
            <p className="text-sm text-zinc-400 mb-5">
              Todas as campanhas, personagens e sessões serão apagados permanentemente. Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleReset}
                className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium transition-colors"
              >
                Apagar tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h3 className="font-semibold text-zinc-100 mb-2">Confirmar importação</h3>
            <p className="text-sm text-zinc-400 mb-5">
              Os dados atuais serão substituídos pelo arquivo selecionado. Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { setConfirmImport(false); setPendingFile(null) }}
                className="flex-1 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmImport}
                className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium transition-colors"
              >
                Importar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
