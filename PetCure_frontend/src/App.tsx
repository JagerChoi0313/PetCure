import AuthLayout from './AuthLayout'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import PersonalCenter from './PersonalCenter'
import RegisterForm from './RegisterForm'
import { Link, Route, Routes } from 'react-router'
import PetPage from './PetPage'
import { PetList } from './PetList'
import {
  ApiError,
  clearToken,
  getCurrentUser,
  getErrorMessage,
  getToken,
  loginUser,
  logoutUser,
  saveToken,
  type UserProfile,
} from './api'

export default function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [restoring, setRestoring] = useState(() => Boolean(getToken()))
  const [restoreFailed, setRestoreFailed] = useState(false)
  const [restoreAttempt, setRestoreAttempt] = useState(0)

  const handleSessionEnded = useCallback((notice: string) => {
    clearToken()
    setUser(null)
    setPassword('')
    setShowRegister(false)
    setRestoreFailed(false)
    setRestoring(false)
    setMessage(notice)
  }, [])

  // 页面加载后，用保存的令牌查询当前用户。
  useEffect(() => {
    const token = getToken()
    if (!token) return

    const controller = new AbortController()

    async function restoreSession() {
      try {
        const profile = await getCurrentUser(token!, controller.signal)
        if (controller.signal.aborted) return

        setUser(profile)
        setRestoreFailed(false)
        setMessage('')
      } catch (error) {
        if (controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          clearToken()
          setRestoreFailed(false)
          setMessage('登录状态已失效，请重新登录')
        } else {
          setRestoreFailed(true)
          setMessage(getErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setRestoring(false)
        }
      }
    }

    void restoreSession()
    return () => controller.abort()
  }, [restoreAttempt])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setSubmitting(true)

    try {
      const login = await loginUser(username.trim(), password)
      const profile = await getCurrentUser(login.accessToken)

      saveToken(login.accessToken)
      setUser(profile)
      setPassword('')
      setMessage('')
    } catch (error) {
      setMessage(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    setMessage('')
    setSubmitting(true)

    try {
      const token = getToken()

      if (token) {
        try {
          await logoutUser(token)
        } catch (error) {
          // 已失效或已撤销的令牌也可以完成本地清理。
          if (!(error instanceof ApiError && error.status === 401)) {
            throw error
          }
        }
      }

      clearToken()
      setUser(null)
      setPassword('')
      setShowRegister(false)
      setMessage('已退出登录')
    } catch (error) {
      setMessage(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (restoring) {
    return (
      <main>
        <h1>PetCure</h1>
        <p role="status">正在检查登录状态…</p>
      </main>
    )
  }

  if (restoreFailed) {
    return (
      <main>
        <h1>PetCure</h1>
        <p role="status">{message}</p>
        <button
          type="button"
          onClick={() => {
            setRestoring(true)
            setRestoreAttempt((attempt) => attempt + 1)
          }}
        >
          重试
        </button>
      </main>
    )
  }

  if (user) {
    return (
      <Routes>
        <Route path="/" element={<PersonalCenter key={user.id} user={user} onUserChange={setUser}
        onSessionEnded={handleSessionEnded} onLogout={handleLogout}
        loggingOut={submitting} logoutMessage={message} />} />
        <Route path="/pets" element={<main className="pet-page"><Link to="/">返回个人中心</Link>
          <PetList onSessionEnded={handleSessionEnded} /></main>} />
        <Route path="/pets/new" element={<PetPage mode="new" onSessionEnded={handleSessionEnded} />} />
        <Route path="/pets/:petId" element={<PetPage mode="detail" onSessionEnded={handleSessionEnded} />} />
        <Route path="/pets/:petId/edit" element={<PetPage mode="edit" onSessionEnded={handleSessionEnded} />} />
        <Route path="*" element={<main className="pet-page"><h1>页面不存在</h1><Link to="/">返回个人中心</Link></main>} />
      </Routes>
    )
  }

  if (showRegister) {
    return (
      <RegisterForm
        onBack={() => setShowRegister(false)}
        onRegistered={(registeredUsername) => {
          setUsername(registeredUsername)
          setPassword('')
          setMessage('注册成功，请登录')
          setShowRegister(false)
        }}
      />
    )
  }

  return (
    <AuthLayout>
      <h1>欢迎回来</h1>
      <p className="auth-subtitle">记录日常，陪伴每一次成长</p>

      <form onSubmit={handleLogin}>
        <fieldset disabled={submitting}>
          <legend>登录信息</legend>

          <p>
            <label>
              账号<br />
              <input
                placeholder="请输入账号"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                maxLength={50}
                required
              />
            </label>
          </p>

          <p>
            <label>
              密码<br />
              <input
                placeholder="请输入密码"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                maxLength={64}
                required
              />
            </label>
          </p>

          <button className="auth-submit" type="submit">
            {submitting ? '登录中…' : '登录'}
          </button>
          <p className="auth-switch">还没有账号？<button
            className="auth-link"
            type="button"
            onClick={() => {
              setMessage('')
              setShowRegister(true)
            }}
          >
            立即注册
          </button></p>
        </fieldset>
      </form>

      <p role="status">{message}</p>
    </AuthLayout>
  )
}
