import { keycloak } from '../auth/keycloak'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3005'

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

async function request<T>(
  path: string,
  options: { method?: HttpMethod; body?: unknown } = {},
): Promise<T> {
  const token = keycloak.token
  if (!token) {
    throw new Error('No Keycloak token available. Please log in again.')
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

export type UserPayload = {
  email: string
  password: string
  username?: string
  name?: string
  role?: string
  isActive?: boolean
  teamId?: string
  departmentId?: string
  positionId?: string
  trackerTid?: string
  requireOtp?: boolean
}

export type TeamPayload = { name: string }
export type DepartmentPayload = { name: string }
export type PositionPayload = {
  name: string
  description?: string
  requiresGeolocation?: boolean
  requiresPhoto?: boolean
}

export type PresencePayload = { status: 'ONLINE' | 'OFFLINE' | 'IDLE' }
