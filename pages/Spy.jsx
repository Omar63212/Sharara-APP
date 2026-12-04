import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, RotateCcw } from 'lucide-react'
import { db } from '../lib/db'
import { TopBar, NeonButton, Avatar } from '../components/ui'
import SpySetup from '../components/SpySetup'
import SpyGame, { buildSession } from '../components/SpyGame'
import { categoryById, categoryName } from '../gameData'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

export default function Spy() {
  const navigate = useNavigate()
  const { addCoins } = useProfile()
  const { L, lang } = useLang()
  const [stage, setStage] = useState('loading')
  const [session, setSession] = useState(null)
  const [saved, setSaved] = useState(null)

  useEffect(() => {
    let alive = true
    db.get('sessions', 'spy')
      .then((row) => {
        if (!alive) return
        const sv = row && row.spy
        if (sv && sv.phase && sv.phase !== 'finished' && Array.isArray(sv.players) && sv.players.length) {
          setSaved(sv)
        }
        setStage('setup')
      })
      .catch(() => { if (alive) setStage('setup') })
    return () => { alive = false }
  }, [])

  const persist = useCallback(async (next) => {
    setSession(next)
    try {
      await db.upsert('sessions', { spy: next, savedAt: new Date().toISOString() }, 'spy')
    } catch (e) { /* التخزين التلقائي اختياري */ }
  }, [])

  const startNew = (config) => {
    const fresh = buildSession({ ...config, lang })
    setSaved(null)
    persist(fresh)
    setStage('play')
  }

  const resume = () => {
    sfx.tap()
    setSession(saved)
    setStage('play')
  }

  if (stage === 'loading') {
    return (
      <div className="min-h-full neon-bg grid place-items-center">
        <div className="text-center">
          <div className="text-5xl anim-float">🕵️</div>
          <div className="text-xs text-white/40 mt-4 tracking-widest">{L('جارٍ التحميل…', 'Loading…')}</div>
        </div>
      </div>
    )
  }

  if (stage === 'play' && session) {
    return (
      <SpyGame
        session={session}
        persist={persist}
        addCoins={addCoins}
        onExit={() => navigate('/games')}
        onNewGame={() => { setSaved(null); setSession(null); setStage('setup') }}
      />
    )
  }

  return (
    <div className="min-h-full neon-bg">
      {saved ? (
        <>
          <TopBar title={L('الجاسوس بيننا', 'Spy Among Us')} />
          <div className="max-w-md mx-auto w-full px-5 py-8">
            <div className="rounded-3xl glass neon-pink p-5 text-center anim-rise">
              <div className="text-[11px] text-white/45 mb-2">{L('لديك دور محفوظ', 'You have a saved round')}</div>
              <div className="font-display text-2xl text-glow">
                {categoryById(saved.categoryId).emoji} {categoryName(categoryById(saved.categoryId), lang)}
              </div>
              <div className="text-xs text-white/55 mt-2">
                {L(
                  'الجولة ' + Math.min(saved.currentRound + 1, saved.rounds) + ' من ' + saved.rounds + ' — ' + saved.players.length + ' لاعبين',
                  'Round ' + Math.min(saved.currentRound + 1, saved.rounds) + ' of ' + saved.rounds + ' — ' + saved.players.length + ' players',
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                {saved.players.map((p) => (
                  <Avatar key={p.id} id={p.avatar} size={34} />
                ))}
              </div>
            </div>

            <div className="grid gap-3 mt-5">
              <NeonButton onClick={resume} className="w-full py-4 flex items-center justify-center gap-2 text-xl">
                <Play size={18} className="fill-white" /> {L('متابعة الدور', 'Resume round')}
              </NeonButton>
              <NeonButton onClick={() => { sfx.tap(); setSaved(null) }} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2 text-base">
                <RotateCcw size={16} /> {L('دور جديد من البداية', 'Start a new round')}
              </NeonButton>
            </div>
          </div>
        </>
      ) : (
        <SpySetup onStart={startNew} />
      )}
    </div>
  )
}
