'use client'

import { useState, useRef, useEffect } from 'react'

const PRESETS = [
  { icon: '🍜', name: 'ラーメン', price: 900 },
  { icon: '🧋', name: 'タピオカ', price: 550 },
  { icon: '🎬', name: 'Netflix月額', price: 1590 },
  { icon: '🍻', name: '飲み会1回', price: 4000 },
  { icon: '💕', name: '推し活月額', price: 15000 },
  { icon: '🏠', name: '家賃1ヶ月', price: 45000 },
  { icon: '📱', name: 'iPhone 16', price: 159800 },
  { icon: '✈️', name: '海外旅行', price: 200000 },
  { icon: '💻', name: 'MacBook Air', price: 248800 },
  { icon: '🎓', name: '大学1年学費', price: 535800 },
]

function calcHours(price: number, wage: number) {
  return price / wage
}

function formatHours(h: number) {
  if (h < 1) return `${Math.round(h * 60)}分`
  return `${h.toFixed(1)}時間`
}

function formatDays(h: number): string | null {
  const days = h / 8
  if (days < 1) return null
  return `約${Math.ceil(days)}日`
}

function colorClass(h: number): string {
  if (h >= 100) return 'text-red-500'
  if (h >= 40) return 'text-orange-500'
  if (h >= 10) return 'text-amber-500'
  if (h >= 3) return 'text-yellow-500'
  return 'text-emerald-500'
}

function bgClass(h: number): string {
  if (h >= 100) return 'bg-red-50 border-red-100'
  if (h >= 40) return 'bg-orange-50 border-orange-100'
  if (h >= 10) return 'bg-amber-50 border-amber-100'
  if (h >= 3) return 'bg-yellow-50 border-yellow-100'
  return 'bg-emerald-50 border-emerald-100'
}

function AnimatedHours({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)
  const prev = useRef(value)
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const from = prev.current
    const to = value
    const duration = 400
    const start = performance.now()
    if (raf.current) cancelAnimationFrame(raf.current)
    function tick(now: number) {
      const p = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(from + (to - from) * ease)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else prev.current = to
    }
    raf.current = requestAnimationFrame(tick)
    return () => { if (raf.current) cancelAnimationFrame(raf.current) }
  }, [value])

  return <>{formatHours(display)}</>
}

export default function Page() {
  const [wage, setWage] = useState(1100)
  const [inputWage, setInputWage] = useState('1100')
  const [customName, setCustomName] = useState('')
  const [customPrice, setCustomPrice] = useState('')
  const [customResult, setCustomResult] = useState<{ name: string; price: number; hours: number } | null>(null)
  const [copied, setCopied] = useState(false)

  const handleWageInput = (v: string) => {
    setInputWage(v)
    const n = parseInt(v)
    if (!isNaN(n) && n >= 900 && n <= 3000) setWage(n)
  }

  const handleCustom = () => {
    const price = parseInt(customPrice.replace(/,/g, ''))
    if (!customName || isNaN(price) || price <= 0) return
    setCustomResult({ name: customName, price, hours: calcHours(price, wage) })
  }

  const handleShare = (name: string, price: number) => {
    const hours = calcHours(price, wage)
    const text = `時給${wage.toLocaleString()}円の私にとって、${name}（¥${price.toLocaleString()}）は${formatHours(hours)}労働分です。\n#時給換算マシン`
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <main className="max-w-[480px] mx-auto min-h-screen bg-white">
      <div className="bg-[#F97316] text-white px-4 pt-12 pb-6">
        <p className="text-sm opacity-80 font-medium">バイトの時給で換算</p>
        <h1 className="text-3xl font-black mt-1">時給換算マシン</h1>
        <p className="text-sm opacity-80 mt-1">出費を「労働時間」で実感しよう</p>
      </div>

      <div className="p-4 space-y-5">
        {/* Wage input */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">あなたの時給</span>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-sm">¥</span>
              <input
                type="number"
                value={inputWage}
                onChange={e => handleWageInput(e.target.value)}
                min={900}
                max={3000}
                className="w-24 text-right text-2xl font-black text-[#F97316] border-b-2 border-[#F97316] focus:outline-none bg-transparent"
              />
              <span className="text-slate-500 text-sm">/h</span>
            </div>
          </div>
          <input
            type="range"
            min={900}
            max={3000}
            step={50}
            value={wage}
            onChange={e => { const v = Number(e.target.value); setWage(v); setInputWage(String(v)) }}
            className="w-full accent-[#F97316]"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>¥900</span>
            <span>最低賃金目安 ¥1,100</span>
            <span>¥3,000</span>
          </div>
        </div>

        {/* Preset cards */}
        <div>
          <h2 className="text-sm font-bold text-slate-500 mb-2">これを買うには何時間？</h2>
          <div className="space-y-2">
            {PRESETS.map(p => {
              const h = calcHours(p.price, wage)
              const days = formatDays(h)
              return (
                <div key={p.name} className={`flex items-center gap-3 p-3 rounded-lg border ${bgClass(h)}`}>
                  <span className="text-2xl w-8 text-center shrink-0">{p.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm">{p.name}</p>
                    <p className="text-xs text-slate-400">¥{p.price.toLocaleString()}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-black text-lg leading-none ${colorClass(h)}`}>
                      <AnimatedHours value={h} />
                    </p>
                    {days && <p className="text-xs text-slate-400 mt-0.5">{days}</p>}
                  </div>
                  <button
                    onClick={() => handleShare(p.name, p.price)}
                    title="コピーしてXでシェア"
                    className="shrink-0 text-slate-300 hover:text-slate-500 transition-colors text-base"
                  >
                    𝕏
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Custom input */}
        <div className="border border-slate-200 rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-600">自分の出費を換算する</h2>
          <input
            value={customName}
            onChange={e => setCustomName(e.target.value)}
            placeholder="商品名（例：ゲーム）"
            className="w-full border border-slate-200 rounded p-2.5 text-sm focus:outline-none focus:border-[#F97316]"
          />
          <div className="flex gap-2">
            <div className="flex items-center flex-1 border border-slate-200 rounded overflow-hidden focus-within:border-[#F97316]">
              <span className="pl-3 text-slate-400 text-sm">¥</span>
              <input
                type="number"
                value={customPrice}
                onChange={e => setCustomPrice(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCustom()}
                placeholder="金額"
                className="flex-1 p-2.5 text-sm focus:outline-none bg-transparent"
              />
            </div>
            <button
              onClick={handleCustom}
              className="bg-[#F97316] text-white px-4 py-2.5 rounded text-sm font-bold"
            >
              換算
            </button>
          </div>
          {customResult && (
            <div className={`flex items-center gap-3 p-3 rounded-lg border ${bgClass(customResult.hours)}`}>
              <span className="text-2xl">💰</span>
              <div className="flex-1">
                <p className="font-semibold text-sm text-slate-800">{customResult.name}</p>
                <p className="text-xs text-slate-400">¥{customResult.price.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className={`font-black text-lg ${colorClass(customResult.hours)}`}>
                  {formatHours(customResult.hours)}
                </p>
                {formatDays(customResult.hours) && (
                  <p className="text-xs text-slate-400">{formatDays(customResult.hours)}</p>
                )}
              </div>
              <button onClick={() => handleShare(customResult.name, customResult.price)} className="text-slate-300 hover:text-slate-500 text-base">𝕏</button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-300 pb-6">税引き前・手取り前の金額で計算</p>
      </div>

      {copied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm px-4 py-2.5 rounded-lg shadow-lg z-50">
          コピーしました ✓
        </div>
      )}
    </main>
  )
}
