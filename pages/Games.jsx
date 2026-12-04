import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ChevronLeft, Play, History } from 'lucide-react'
import { db } from '../lib/db'
import { GAMES, COVERS_URL, gameName, gameTagline } from '../gameData'
import { CoinsChip } from '../components/ui'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

function Cover({ game }) {
  const [failed, setFailed] = useState(false)
  if (game.logo && !failed) {
    return (
      <img
        src={game.logo}
        alt=""
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    )
  }
  if (game.cover) {
    return (
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(' + COVERS_URL + ')',
          backgroundSize: '200% 200%',
          backgroundPosition: game.cover,
          backgroundRepeat: 'no-repeat',
        }}
      />
    )
  }
  return (
    <div
      className="absolute inset-0 grid place-items-center text-6xl"
      style={{ background: 'radial-gradient(circle at 50% 40%, ' + game.glow + ', #070d1b 72%)' }}
    >
      {game.emoji}
    </div>
  )
}

function Card({ game, saved, index, onOpen }) {
  const { L, lang } = useLang()
  return (
    <button
      onClick={() => onOpen(game)}
      style={{ animationDelay: index * 70 + 'ms' }}
      className="anim-rise group relative rounded-[18px] overflow-hidden border border-[#1c2d54] bg-[linear-gradient(180deg,#0d1730_0%,#070d1b_100%)] shadow-[0_14px_34px_-18px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.07)] transition active:scale-[0.975] hover:border-[#2b4377]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#070d1b]">
        <Cover game={game} />
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 50% 92%, ' + game.glow + ', transparent 60%)' }}
        />
        {saved && (
          <div className="absolute top-2 end-2 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur px-2 py-1 text-[10px] font-black text-cyan-200 border border-cyan-300/40">
            <History size={10} /> {L('دور محفوظ', 'Saved')}
          </div>
        )}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-white/[0.06]" />
      </div>

      <div className="relative flex items-center justify-between gap-1 px-2.5 py-2.5 border-t border-white/[0.08] bg-[#0a1224]">
        <div className="min-w-0 text-start">
          <div className="font-display text-[15px] sm:text-[17px] text-white truncate leading-tight">
            {gameName(game, lang)}
          </div>
          <div className="text-[9px] sm:text-[10px] text-white/40 truncate">{gameTagline(game, lang)}</div>
        </div>
        <span className="shrink-0 grid place-items-center w-6 h-6 rounded-full bg-gradient-to-br from-cyan-300 to-blue-600 text-[#04101c]">
          <Play size={11} className="fill-[#04101c]" />
        </span>
      </div>
    </button>
  )
}

export default function Games() {
  const navigate = useNavigate()
  const { L, lang, dir } = useLang()
  const [saved, setSaved] = useState({})

  useEffect(() => {
    let alive = true
    Promise.all(
      GAMES.map((g) =>
        db.get('sessions', g.id)
          .then((row) => [g.id, row && row[g.id]])
          .catch(() => [g.id, null]),
      ),
    ).then((pairs) => {
      if (!alive) return
      const map = {}
      pairs.forEach(([id, s]) => {
        if (s && s.phase && s.phase !== 'finished') map[id] = true
      })
      setSaved(map)
    })
    return () => { alive = false }
  }, [])

  const open = (game) => {
    sfx.reveal()
    navigate(game.path)
  }

  const Back = dir === 'rtl' ? ChevronRight : ChevronLeft

  return (
    <div className="relative min-h-full flex flex-col bg-[#061024]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#1b4bff]/20 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-[#00e7ff]/10 blur-3xl" />
      </div>

      <header className="relative z-20 sticky top-0 bg-[#050e20]/85 backdrop-blur-xl border-b border-white/[0.06] px-3 pt-3 pb-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => { sfx.tap(); navigate('/') }}
            className="w-11 h-11 grid place-items-center rounded-full bg-[#132a55]/80 border border-[#284a86] text-white/85 active:scale-95 transition"
            aria-label={L('رجوع', 'Back')}
          >
            <Back size={22} />
          </button>
          <h1 className="font-display text-[26px] leading-none text-white drop-shadow-[0_0_18px_rgba(70,140,255,0.8)]">
            {L('الألعاب', 'Games')}
          </h1>
          <CoinsChip />
        </div>
      </header>

      <div className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-3 md:px-8 py-4 pb-28">
        <p className="text-[11px] sm:text-xs text-white/45 mb-3 px-1">
          {L('اختر لعبتك — كل دور كامل يمنحك 5 عملات', 'Pick a game — a full round earns you 5 coins')}
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {GAMES.map((game, i) => (
            <Card key={game.id} game={game} saved={!!saved[game.id]} index={i} onOpen={open} />
          ))}
        </div>

        <div className="mt-5 rounded-3xl border border-[#1c2d54] bg-[#0a1224]/80 p-4 flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 grid place-items-center rounded-2xl bg-gradient-to-br from-cyan-400/25 to-fuchsia-500/20 text-lg">
            🎮
          </div>
          <p className="text-[11px] sm:text-sm text-white/55 leading-relaxed">
            {L(
              'كل لعبة تحفظ دورك تلقائيًا: اخرج في أي وقت وارجع له من هنا بزر «دور محفوظ».',
              'Every game saves your round automatically — leave any time and come back with the “Saved” badge.',
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
