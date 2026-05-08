import { useState } from 'react'
import { Plus, Swords } from 'lucide-react'
import { useCampaigns } from '../hooks/useCampaigns'
import CampaignCard from '../components/CampaignCard'
import CampaignModal from '../components/modals/CampaignModal'

export default function CampaignsPage() {
  const campaigns = useCampaigns()
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-zinc-100">Campaign Tracker</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="w-9 h-9 flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-zinc-500">
          <Swords size={40} strokeWidth={1.5} />
          <p className="text-sm text-center">Nenhuma campanha ainda.<br />Crie a primeira!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {campaigns.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      )}

      <CampaignModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
