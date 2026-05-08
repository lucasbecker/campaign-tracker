import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
}

export default function InstallPrompt() {
  const [visible, setVisible] = useState(false)
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      promptRef.current = e as BeforeInstallPromptEvent
      if (!localStorage.getItem('pwa-dismissed')) {
        setVisible(true)
      }
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!visible) return null

  const handleInstall = async () => {
    await promptRef.current?.prompt()
    setVisible(false)
  }

  const handleDismiss = () => {
    localStorage.setItem('pwa-dismissed', '1')
    setVisible(false)
  }

  return (
    <div className="fixed bottom-16 left-0 right-0 mx-4 mb-2 bg-zinc-800 border border-zinc-700 rounded-xl p-3 flex items-center gap-3 z-40">
      <p className="flex-1 text-sm text-zinc-200">Instale o app para usar offline</p>
      <button
        onClick={handleInstall}
        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-medium rounded-lg transition-colors"
      >
        Instalar
      </button>
      <button onClick={handleDismiss} className="text-zinc-400 hover:text-zinc-200 transition-colors">
        <X size={18} />
      </button>
    </div>
  )
}
