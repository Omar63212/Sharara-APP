import { useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ProfileProvider } from './hooks/useProfile'
import { LangProvider, useLang } from './i18n'
import { Sidebar } from './components/ui'
import Home from './pages/Home'
import Games from './pages/Games'
import StorePage from './pages/Store'
import Spy from './pages/Spy'
import BombPage from './pages/Bomb'
import GlowPage from './pages/Glow'
import SparkPage from './pages/Spark'

function ScrollReset({ scrollRef }) {
  const { pathname } = useLocation()
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [pathname, scrollRef])
  return null
}

function Shell() {
  const { dir } = useLang()
  const scrollRef = useRef(null)

  return (
    <div className="h-full flex neon-bg text-white" dir={dir}>
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <main ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto">
          <ScrollReset scrollRef={scrollRef} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Games />} />
            <Route path="/store" element={<StorePage />} />
            <Route path="/spy" element={<Spy />} />
            <Route path="/bomb" element={<BombPage />} />
            <Route path="/glow" element={<GlowPage />} />
            <Route path="/spark" element={<SparkPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <LangProvider>
        <ProfileProvider>
          <Shell />
        </ProfileProvider>
      </LangProvider>
    </HashRouter>
  )
}
