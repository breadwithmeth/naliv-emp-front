import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  KEYCLOAK_REDIRECT_URI,
  initKeycloak,
  keycloak,
  resetKeycloakInit,
} from './keycloak'

const refreshToken = async () => {
  if (!keycloak.authenticated) return
  await keycloak.updateToken(70).catch(() => keycloak.login())
}

type AuthContextValue = {
  username?: string
  token?: string
  realm?: string
  clientId?: string
  login: () => void
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    keycloak.onTokenExpired = () => {
      refreshToken()
    }

    keycloak.onAuthRefreshSuccess = () => {
      setVersion((current) => current + 1)
    }

    initKeycloak()
      .then((authenticated) => {
        if (!active) return
        if (!authenticated) {
          keycloak.login({ redirectUri: KEYCLOAK_REDIRECT_URI })
          return
        }
        setStatus('ready')
        setVersion((current) => current + 1)
      })
      .catch((err: unknown) => {
        if (!active) return
        resetKeycloakInit()
        setError(err instanceof Error ? err.message : 'Authentication failed')
        setStatus('error')
      })

    const interval = setInterval(() => {
      refreshToken()
    }, 20000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      username: keycloak.tokenParsed?.preferred_username as string | undefined,
      token: keycloak.token ?? undefined,
      realm: keycloak.realm,
      clientId: keycloak.clientId,
      login: () => keycloak.login(),
      logout: () => keycloak.logout({ redirectUri: KEYCLOAK_REDIRECT_URI }),
      refresh: refreshToken,
    }),
    [version],
  )

  if (status === 'loading') {
    return (
      <div className="app-shell">
        <div className="panel">
          <p className="eyebrow">Keycloak</p>
          <h1>Signing you in…</h1>
          <p className="muted">Redirecting to the identity provider.</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="app-shell">
        <div className="panel">
          <p className="eyebrow">Keycloak</p>
          <h1>Authentication failed</h1>
          <p className="muted">{error}</p>
          <div className="actions">
            <button onClick={() => keycloak.login()}>Try again</button>
          </div>
        </div>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
