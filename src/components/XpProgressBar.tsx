import { getXpProgress } from '../lib/xp'

interface Props {
  xp: number
}

export default function XpProgressBar({ xp }: Props) {
  const { level, current, needed, percent } = getXpProgress(xp)

  return (
    <div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-500 rounded-full transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-zinc-500 mt-1">
        {level === 20
          ? 'Nível máximo (20)'
          : `${current.toLocaleString('pt-BR')} / ${needed.toLocaleString('pt-BR')} XP para o nível ${level + 1}`}
      </p>
    </div>
  )
}
