import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { CHARACTERS, characterById, characterName } from '../gameData'
import { Avatar, TopBar, Toast } from '../components/ui'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

export default function StorePage() {
  const { profile, buy, setAvatar } = useProfile()
  const { L, lang } = useLang()
  const [toast, setToast] = useState('')

  const say = (text) => {
    setToast(text)
    setTimeout(() => setToast(''), 2200)
  }

  const onBuy = async (ch) => {
    const res = await buy(ch.id)
    if (res.ok) {
      sfx.coin()
      say(L('تم شراء «' + characterName(ch, lang) + '» — جاهزة للعب', characterName(ch, lang) + ' unlocked — ready to play'))
    } else {
      sfx.wrong()
      if (res.code === 'coins') {
        say(L('تحتاج ' + res.need + ' عملة إضافية', 'You need ' + res.need + ' more coins'))
      } else if (res.code === 'owned') {
        say(L('تملك هذه الشخصية بالفعل', 'You already own this character'))
      } else if (res.code === 'notready') {
        say(L('انتظر لحظة، لم يكتمل التحميل بعد', 'Hold on, still loading'))
      } else {
        say(L('لم تكتمل العملية، حاول مرة أخرى', 'Purchase failed, try again'))
      }
    }
  }

  const onUse = async (ch) => {
    sfx.flip()
    await setAvatar(ch.id)
    say(L('«' + characterName(ch, lang) + '» صارت شخصيتك', characterName(ch, lang) + ' is now your character'))
  }

  return (
    <div className="min-h-full neon-bg">
      <TopBar title={L('المتجر', 'Store')} />
      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 py-5 pb-28">
        <div className="rounded-3xl glass neon-cyan p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-white/45">{L('رصيدك الحالي', 'Your balance')}</div>
            <div className="font-display text-3xl text-amber-200 flex items-center gap-2">
              <span className="grid place-items-center w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-yellow-600 text-sm text-amber-950">⛁</span>
              {profile.coins}
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-cyan-100/80 rounded-2xl bg-cyan-400/10 border border-cyan-300/20 px-3 py-2">
            <Sparkles size={14} />
            {L('أكمل دورًا كاملًا في أي لعبة ← 5 عملات', 'Finish a full round in any game → 5 coins')}
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 mb-3">
          <h2 className="font-display text-2xl text-glow">{L('الشخصيات', 'Characters')}</h2>
          <span className="text-[11px] text-white/40">
            {L(profile.owned.length + ' من ' + CHARACTERS.length + ' مملوكة', profile.owned.length + ' of ' + CHARACTERS.length + ' owned')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
          {CHARACTERS.map((ch, i) => {
            const owned = profile.owned.includes(ch.id)
            const active = profile.avatar === ch.id
            return (
              <div
                key={ch.id}
                style={{ animationDelay: Math.min(i * 30, 300) + 'ms' }}
                className={'anim-rise rounded-3xl p-3 flex flex-col items-center gap-2 transition ' + (active ? 'glass neon-pink' : 'glass')}
              >
                <Avatar id={ch.id} size={64} dim={!owned} />
                <div className="font-bold text-sm text-center leading-tight">{characterName(ch, lang)}</div>

                {owned ? (
                  active ? (
                    <div className="w-full flex items-center justify-center gap-1 rounded-xl bg-fuchsia-500/20 border border-fuchsia-300/30 text-fuchsia-100 text-[11px] font-black py-2">
                      <Check size={13} /> {L('شخصيتك', 'Selected')}
                    </div>
                  ) : (
                    <button
                      onClick={() => onUse(ch)}
                      className="w-full rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/80 text-[11px] font-black py-2 active:scale-95 transition"
                    >
                      {L('تعيين', 'Use')}
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => onBuy(ch)}
                    className={
                      'w-full rounded-xl py-2 text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 transition ' +
                      (profile.coins >= ch.price
                        ? 'bg-gradient-to-l from-amber-300 to-yellow-500 text-amber-950'
                        : 'bg-white/5 text-white/40 border border-white/10')
                    }
                  >
                    <span className="grid place-items-center w-4 h-4 rounded-full bg-black/20 text-[9px]">⛁</span>
                    {ch.price}
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <p className="text-[11px] text-white/30 text-center mt-6 leading-relaxed">
          {L(
            'تبدأ بالشخصيات الثلاث المجانية — وكل شخصية تشتريها تُفتح لك للأبد داخل كل الألعاب.',
            'You start with the three free characters — every character you buy stays unlocked forever in all games.',
          )}
        </p>
      </div>
      <Toast text={toast} />
    </div>
  )
}
