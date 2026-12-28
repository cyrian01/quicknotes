export interface User {
  id: number
  nom: string
  email: string
}

interface StoredUser extends User {
  passwordHash: string
  passwordSalt: string
}

const USERS_STORAGE_KEY = 'users'
const SESSION_STORAGE_KEY = 'currentUser'
const PASSWORD_HASH_ITERATIONS = 310_000

export async function registerUser(nom: string, email: string, password: string): Promise<User> {
  const users = getStoredUsers()
  const normalizedEmail = email.trim().toLocaleLowerCase()

  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error('Un compte existe déjà avec cette adresse e-mail.')
  }

  const id = users.reduce((highestId, user) => Math.max(highestId, user.id), 0) + 1
  if (!Number.isSafeInteger(id)) {
    throw new Error('Impossible de générer un identifiant pour ce compte.')
  }

  const passwordSalt = createSalt()
  const user: StoredUser = {
    id,
    nom: nom.trim(),
    email: normalizedEmail,
    passwordSalt,
    passwordHash: await hashPassword(password, passwordSalt),
  }

  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, user]))

  const publicUser: User = { id: user.id, nom: user.nom, email: user.email }
  setCurrentUser(publicUser)
  return publicUser
}

export async function loginUser(email: string, password: string): Promise<User> {
  const normalizedEmail = email.trim().toLocaleLowerCase()
  const user = getStoredUsers().find((storedUser) => storedUser.email === normalizedEmail)

  if (!user || (await hashPassword(password, user.passwordSalt)) !== user.passwordHash) {
    throw new Error('Adresse e-mail ou mot de passe incorrect.')
  }

  const publicUser: User = { id: user.id, nom: user.nom, email: user.email }
  setCurrentUser(publicUser)
  return publicUser
}

export function getCurrentUser(): User | null {
  const storedUser = window.localStorage.getItem(SESSION_STORAGE_KEY)
  if (storedUser === null) return null

  const parsedUser: unknown = JSON.parse(storedUser)
  if (!isUser(parsedUser)) {
    throw new Error('La session enregistrée a un format invalide.')
  }

  return parsedUser
}

export function logoutUser(): void {
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
}

function setCurrentUser(user: User): void {
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
}

function getStoredUsers(): StoredUser[] {
  const storedUsers = window.localStorage.getItem(USERS_STORAGE_KEY)
  if (storedUsers === null) return []

  const parsedUsers: unknown = JSON.parse(storedUsers)
  if (!Array.isArray(parsedUsers) || !parsedUsers.every(isStoredUser)) {
    throw new Error('Les comptes enregistrés ont un format invalide.')
  }

  return parsedUsers
}

function createSalt(): string {
  const salt = window.crypto.getRandomValues(new Uint8Array(16))
  return bytesToHex(salt)
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const hash = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: hexToBuffer(salt),
      iterations: PASSWORD_HASH_ITERATIONS,
    },
    key,
    256,
  )

  return bytesToHex(new Uint8Array(hash))
}

function hexToBuffer(value: string): ArrayBuffer {
  const buffer = new ArrayBuffer(value.length / 2)
  const bytes = new Uint8Array(buffer)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16)
  }
  return buffer
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'number' &&
    Number.isSafeInteger(user.id) &&
    typeof user.nom === 'string' &&
    typeof user.email === 'string'
  )
}

function isStoredUser(value: unknown): value is StoredUser {
  if (typeof value !== 'object' || value === null) return false

  const user = value as Record<string, unknown>
  return isUser(value) && typeof user.passwordHash === 'string' && typeof user.passwordSalt === 'string'
}
