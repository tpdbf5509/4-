import { Component, StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { stopDoubleTapZoom } from './ui/notap.js'
import { watchVersion } from './net/version.js'

stopDoubleTapZoom()
watchVersion()

// 관리 화면(?admin) — 게임과 따로 불러온다
const AdminView = lazy(() => import('./AdminView.jsx'))
const isAdmin = new URLSearchParams(location.search).has('admin')
// 격자 연습장(?sandbox) — 캐릭터를 게임에 넣기 전에 이 기기에서만 써 본다(Sandbox.jsx)
const Sandbox = lazy(() => import('./Sandbox.jsx'))
const isSandbox = new URLSearchParams(location.search).has('sandbox')

// 화면 그리기 중 오류가 나도 흰 화면이 되지 않게 이유와 새로 고침 단추를 보인다(12월 7일 사용자 「흰 화면」 신고)
class Guard extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  render() {
    const { err } = this.state
    if (!err) return this.props.children
    const msg = String((err && (err.stack || err.message)) || err).split('\n').slice(0, 4).join('\n')
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#1b2a1c', color: '#f3e6c4', padding: 16 }}>
        <div style={{ maxWidth: 520, background: '#3a2a1c', border: '1px solid #8a6a3a', borderRadius: 12, padding: 20 }}>
          <h2 style={{ margin: '0 0 8px' }}>화면에 문제가 생겼습니다</h2>
          <p style={{ margin: '0 0 12px', fontSize: 14 }}>새로 고치면 대부분 돌아옵니다. 계속되면 아래 글을 알려 주세요.</p>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, opacity: 0.8, margin: '0 0 12px' }}>{msg}</pre>
          <button type="button" onClick={() => location.reload()} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #c9a15a', background: '#6b4a24', color: '#fff3d6', cursor: 'pointer' }}>새로 고치기</button>
        </div>
      </div>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode><Guard>
    {isAdmin ? <Suspense fallback={null}><AdminView /></Suspense>
      : isSandbox ? <Suspense fallback={null}><Sandbox /></Suspense> : <App />}
  </Guard></StrictMode>,
)
