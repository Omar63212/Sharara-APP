import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, History } from 'lucide-react'
import { db } from '../lib/db'
import { Logo, LOGO_URL, CoinsChip, NeonButton, StoreButton, LangToggle } from '../components/ui'
import { GAMES, gameName } from '../gameData'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

function resumeLabel(id, s, L) {
  if (id === 'bomb') {
    return L('الجولة ' + ((s.roundIndex || 0) + 1), 'Round ' + ((s.roundIndex || 0) + 1))
  }
  if (id === 'glow') {
    const total = Array.isArray(s.teams) ? s.teams.length * (s.roundsPerTeam || 1) : s.rounds || 1
    const cur = Math.min((s.roundIndex || 0) + 1, total)
    return L('الجولة ' + cur + ' من ' + total, 'Round ' + cur + ' of ' + total)
  }
  if (id === 'spark') {
    const n = Array.isArray(s.players) ? s.players.length : 0
    return L(
      'الجولة ' + ((s.roundIndex || 0) + 1) + ' · الدور ' + ((s.turnIndex || 0) + 1) + ' من ' + n,
      'Round ' + ((s.roundIndex || 0) + 1) + ' · turn ' + ((s.turnIndex || 0) + 1) + ' of ' + n,
    )
  }
  return L(
    'الجولة ' + Math.min(s.currentRound + 1, s.rounds) + ' من ' + s.rounds,
    'Round ' + Math.min(s.currentRound + 1, s.rounds) + ' of ' + s.rounds,
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { L, lang } = useLang()
  const [saves, setSaves] = useState([])
  const [logoFailed, setLogoFailed] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all(
      GAMES.map((g) =>
        db.get('sessions', g.id)
          .then((row) => [g, row && row[g.id]])
          .catch(() => [g, null]),
      ),
    ).then((pairs) => {
      if (!alive) return
      const list = pairs
        .filter(([g, s]) => s && s.phase && s.phase !== 'finished')
        .filter(([g, s]) => (g.id === 'bomb' ? !!(s.prompt && Array.isArray(s.order)) : true))
        .map(([g, s]) => ({ game: g, session: s }))
      setSaves(list)
    })
    return () => { alive = false }
  }, [])

  return (
    <div className="relative min-h-full flex flex-col neon-bg">
      <div className="neon-grid absolute inset-0 pointer-events-none" />

      <header className="relative z-10 flex items-center justify-between gap-2 px-4 safe-top pb-2">
        <div className="flex items-center gap-2">
          <StoreButton />
          <LangToggle />
        </div>
        <CoinsChip />
      </header>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-4">
        <div className="relative anim-rise w-full max-w-[270px] sm:max-w-[340px] lg:max-w-[400px]">
          <div
            className="absolute -inset-8 rounded-full blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(255,43,145,0.42), rgba(0,231,255,0.20) 52%, transparent 74%)' }}
          />
          {logoFailed ? (
            <Logo size={220} float className="mx-auto" />
          ) : (
            <img
              src={LOGO_URL}
              alt={L('شرارة جيمز', 'Sharara Games')}
              onError={() => setLogoFailed(true)}
              className="relative w-full h-auto rounded-[26px] sm:rounded-[34px] neon-pink anim-float object-cover"
            />
          )}
        </div>

        <p className="text-white/55 text-xs sm:text-base mt-5 tracking-wide text-center">
          {L('أربع ألعاب نيون… وجولة واحدة تكفي لتبدأ', 'Four neon games — one round is all it takes')}
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-[11px] text-cyan-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 anim-glow" />
          {L('الألعاب الأربع متاحة الآن', 'All four games are ready')}
        </div>
      </div>

      <div className="relative z-10 px-5 pt-2 pb-[calc(1.25rem_+_var(--sab))]">
        {saves.length > 0 && (
          <div className="w-full max-w-md mx-auto mb-3 grid gap-2">
            {saves.map(({ game, session }) => (
              <button
                key={game.id}
                onClick={() => { sfx.tap(); navigate(game.path) }}
                className="w-full flex items-center gap-2 rounded-2xl glass border-cyan-300/30 px-3 py-2.5 text-sm font-bold text-cyan-100 active:scale-[0.98] transition"
              >
                <History size={15} className="shrink-0" />
                <span className="truncate">{L('متابعة ', 'Resume ')}{gameName(game, lang)}</span>
                <span className="text-[11px] text-white/45 ms-auto shrink-0">{resumeLabel(game.id, session, L)}</span>
              </button>
            ))}
          </div>
        )}
        <NeonButton onClick={() => navigate('/games')} className="w-full max-w-md mx-auto flex items-center justify-center gap-3 py-4 text-2xl">
          <Play size={22} className="fill-white" />
          {L('ابدأ اللعب', 'Start playing')}
        </NeonButton>
        <p className="text-center text-[11px] text-white/35 mt-3">
          {L('أكمل دورًا كاملًا في أي لعبة تحصل بعده على 5 عملات', 'Finish a full round in any game to earn 5 coins')}
        </p>
      </div>
    </div>
  )
}
