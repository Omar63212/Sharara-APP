import { useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useNavigate } from 'react-router-dom'
import { Coins, X, ArrowRight, ArrowLeft, Home, Gamepad2, Store, Sparkles, Languages } from 'lucide-react'
import { characterById, characterName } from '../gameData'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

export const LOGO_URL =
  'https://api.whacka.app/storage/v1/object/public/app-images/platform/chat/image/22df8932-d19d-499a-a8e5-7d9dbd0b1e65/0be1ae50-c86a-44a4-b15f-297d78659a8a.png'

export function Logo({ size = 120, className = '', float = false, src }) {
  const { L } = useLang()
  const [failed, setFailed] = useState(false)
  const style = { width: size, height: size }
  if (failed) {
    return (
      <div
        style={style}
        className={
          'flex items-center justify-center rounded-[30%] bg-gradient-to-br from-cyan-400/30 via-fuchsia-500/20 to-indigo-600/30 neon-cyan ' +
          (float ? 'anim-float ' : '') +
          className
        }
      >
        <Sparkles style={{ width: size * 0.5, height: size * 0.5 }} className="text-cyan-200" />
      </div>
    )
  }
  return (
    <img
      src={src || LOGO_URL}
      alt={L('شرارة جيمز', 'Sharara Games')}
      style={style}
      onError={() => setFailed(true)}
      className={'rounded-[30%] object-cover neon-pink ' + (float ? 'anim-float ' : '') + className}
    />
  )
}

export function CoinsChip({ onClick }) {
  const { profile } = useProfile()
  const navigate = useNavigate()
  const { L } = useLang()
  return (
    <button
      onClick={() => { sfx.tap(); if (onClick) onClick(); else navigate('/store') }}
      aria-label={L('عملات', 'Coins')}
      className="flex items-center gap-2 rounded-full glass px-3 py-2 neon-cyan active:scale-95 transition"
    >
      <span className="grid place-items-center w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 to-yellow-600 text-[13px] font-black text-amber-950">
        ⛁
      </span>
      <span className="font-black text-amber-200 tabular-nums">{profile.coins}</span>
    </button>
  )
}

export function StoreButton() {
  const navigate = useNavigate()
  const { L } = useLang()
  return (
    <button
      onClick={() => { sfx.tap(); navigate('/store') }}
      aria-label={L('المتجر', 'Store')}
      className="w-11 h-11 grid place-items-center rounded-full glass neon-pink text-fuchsia-200 active:scale-95 transition"
    >
      <Store size={19} />
    </button>
  )
}

export function LangToggle() {
  const { toggle, isEn, L } = useLang()
  return (
    <button
      onClick={() => { sfx.flip(); toggle() }}
      aria-label={L('تغيير اللغة', 'Change language')}
      className="h-11 px-2.5 min-w-11 flex items-center justify-center gap-1.5 rounded-full glass neon-cyan text-cyan-200 active:scale-95 transition"
    >
      <Languages size={17} />
      <span className="text-[11px] font-black">{isEn ? 'AR' : 'EN'}</span>
    </button>
  )
}

export function Avatar({ id, size = 44, dim = false, className = '' }) {
  const ch = characterById(id)
  return (
    <div
      className={'rounded-full bg-gradient-to-br p-[2px] ' + ch.ring + (dim ? ' opacity-45' : '') + ' ' + className}
      style={{ width: size, height: size }}
    >
      <div
        className="w-full h-full rounded-full bg-[#0b0616] grid place-items-center leading-none"
        style={{ fontSize: Math.round(size * 0.52) }}
      >
        <span>{ch.emoji}</span>
      </div>
    </div>
  )
}

export function NeonButton({ children, onClick, variant = 'blue', className = '', disabled = false, type = 'button' }) {
  const styles = {
    blue: 'bg-gradient-to-l from-sky-400 via-blue-500 to-indigo-500 text-white shadow-[0_10px_40px_-8px_rgba(56,130,255,0.85)]',
    pink: 'bg-gradient-to-l from-fuchsia-500 via-pink-500 to-rose-500 text-white shadow-[0_10px_40px_-8px_rgba(255,43,145,0.8)]',
    cyan: 'bg-gradient-to-l from-teal-300 via-cyan-400 to-sky-500 text-[#031018] shadow-[0_10px_40px_-8px_rgba(0,231,255,0.75)]',
    ghost: 'glass text-white/90',
  }
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => { if (disabled) return; sfx.tap(); onClick && onClick(e) }}
      className={
        'relative overflow-hidden rounded-2xl font-display text-lg px-6 py-3.5 transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 ' +
        styles[variant] + ' ' + className
      }
    >
      {children}
    </button>
  )
}

export function TopBar({ title, back = true, right = null }) {
  const navigate = useNavigate()
  const { dir, L } = useLang()
  const Back = dir === 'rtl' ? ArrowRight : ArrowLeft
  return (
    <div className="sticky top-0 z-30 px-3 pt-3 pb-2 backdrop-blur-xl bg-[#08040f]/75 border-b border-white/5">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {back && (
            <button
              onClick={() => { sfx.tap(); navigate(-1) }}
              className="w-11 h-11 grid place-items-center rounded-2xl glass text-white/80 active:scale-95"
              aria-label={L('رجوع', 'Back')}
            >
              <Back size={20} />
            </button>
          )}
          <h1 className="font-display text-2xl truncate text-glow">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {right}
          <CoinsChip />
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { profile } = useProfile()
  const { L, toggle, isEn } = useLang()
  const nav = [
    { to: '/', label: L('الرئيسية', 'Home'), Icon: Home },
    { to: '/games', label: L('الألعاب', 'Games'), Icon: Gamepad2 },
    { to: '/store', label: L('المتجر', 'Store'), Icon: Store },
  ]
  return (
    <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 flex-col border-l border-white/10 bg-white/[0.025] backdrop-blur-xl p-5 gap-6">
      <NavLink to="/" className="flex items-center gap-3">
        <Logo size={48} />
        <div className="leading-tight">
          <div className="font-display text-xl text-glow">{L('شرارة جيمز', 'Sharara Games')}</div>
          <div className="text-[11px] text-white/45">{L('أربع ألعاب… شرارة واحدة', 'Four games, one spark')}</div>
        </div>
      </NavLink>

      <nav className="flex flex-col gap-1.5">
        {nav.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              'flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold transition ' +
              (isActive
                ? 'bg-gradient-to-l from-fuchsia-500/25 to-cyan-400/15 text-white neon-pink'
                : 'text-white/60 hover:text-white hover:bg-white/5')
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="rounded-2xl glass px-3 py-3 flex items-center justify-between">
          <span className="text-xs text-white/50">{L('رصيدك', 'Balance')}</span>
          <span className="flex items-center gap-1.5 font-black text-amber-200">
            <span className="grid place-items-center w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-yellow-600 text-[11px] text-amber-950">⛁</span>
            {profile.coins}
          </span>
        </div>
        <button
          onClick={() => { sfx.flip(); toggle() }}
          className="rounded-2xl glass px-3 py-3 flex items-center justify-between text-white/70 hover:text-white transition"
        >
          <span className="flex items-center gap-2 text-sm font-bold">
            <Languages size={16} /> {L('اللغة', 'Language')}
          </span>
          <span className="text-xs font-black text-cyan-200">{isEn ? 'English' : 'العربية'}</span>
        </button>
      </div>
    </aside>
  )
}

export function Modal({ open, onClose, title, children, footer }) {
  const { dir, L } = useLang()
  if (!open) return null
  const shell = document.getElementById('app-shell') || document.body
  return createPortal(
    <div
      className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-end md:items-center justify-center"
      style={{ height: 'var(--visual-height, 100dvh)' }}
      onClick={onClose}
    >
      <div
        dir={dir}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-lg glass rounded-t-3xl md:rounded-3xl p-5 pb-8 anim-rise overflow-y-auto"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl text-glow">{title}</h2>
          <button onClick={() => { sfx.tap(); onClose && onClose() }} className="w-9 h-9 grid place-items-center rounded-xl bg-white/10 text-white/70" aria-label={L('إغلاق', 'Close')}>
            <X size={18} />
          </button>
        </div>
        {children}
        {footer && <div className="mt-4">{footer}</div>}
      </div>
    </div>,
    shell,
  )
}

export function Toast({ text }) {
  const shell = document.getElementById('app-shell') || document.body
  if (!text) return null
  return createPortal(
    <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center pointer-events-none px-4">
      <div className="glass rounded-2xl px-4 py-3 text-sm font-bold text-white neon-cyan anim-pop max-w-sm text-center">{text}</div>
    </div>,
    shell,
  )
}

export { Coins }
