import { Radio } from 'lucide-react'

interface TickerBarProps {
  items: string[]
}

export function TickerBar({ items }: TickerBarProps) {
  const repeated = [...items, ...items]

  return (
    <div className="bg-[#141311] text-[#F5F1E8] border-b-2 border-[#C92A2A] overflow-hidden select-none">
      <div className="flex items-center">
        <div className="shrink-0 z-10 bg-[#C92A2A] text-[#FFFDF8] px-3.5 py-2 flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest uppercase border-r border-[#141311]">
          <span className="w-2 h-2 rounded-full bg-[#FFFDF8] live-dot" />
          <Radio className="w-3.5 h-3.5" />
          <span>Casualty Wire</span>
        </div>
        <div className="overflow-hidden flex-1 py-2">
          <div className="animate-ticker flex items-center gap-10 whitespace-nowrap font-mono text-xs text-[#EBE5D8]">
            {repeated.map((text, idx) => (
              <span key={idx} className="inline-flex items-center gap-4">
                <span>{text}</span>
                <span className="text-[#E03131] font-bold">†</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
