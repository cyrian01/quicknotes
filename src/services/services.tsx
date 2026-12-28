export interface NoteRecord {
  id: number
  titre: string
  description: string
  user_id: number
}

const NOTES_STORAGE_KEY = 'notes'

export function getNotes(userId: number): NoteRecord[] {
  return getAllNotes().filter((note) => note.user_id === userId)
}

export function addNote(userId: number, titre: string, description: string): NoteRecord {
  const notes = getAllNotes()
  const id = notes.reduce((highestId, note) => Math.max(highestId, note.id), 0) + 1

  if (!Number.isSafeInteger(id)) {
    throw new Error('Impossible de générer un identifiant pour cette note.')
  }

  const note: NoteRecord = {
    id,
    titre,
    description,
    user_id: userId,
  }

  window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([...notes, note]))
  return note
}

export function editNote(
  id: number,
  userId: number,
  titre: string,
  description: string,
): NoteRecord {
  const notes = getAllNotes()
  const noteIndex = notes.findIndex((note) => note.id === id && note.user_id === userId)

  if (noteIndex === -1) {
    throw new Error('La note à modifier est introuvable.')
  }

  const updatedNote: NoteRecord = {
    ...notes[noteIndex],
    titre,
    description,
  }
  const updatedNotes = notes.map((note) =>
    note.id === id && note.user_id === userId ? updatedNote : note,
  )

  window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes))
  return updatedNote
}

export function deleteNote(id: number, userId: number): void {
  const notes = getAllNotes()
  const remainingNotes = notes.filter((note) => note.id !== id || note.user_id !== userId)

  if (remainingNotes.length === notes.length) {
    throw new Error('La note à supprimer est introuvable.')
  }

  window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(remainingNotes))
}

function getAllNotes(): NoteRecord[] {
  const storedNotes = window.localStorage.getItem(NOTES_STORAGE_KEY)
  if (storedNotes === null) return []

  const parsedNotes: unknown = JSON.parse(storedNotes)
  if (!isNoteRecordArray(parsedNotes)) {
    throw new Error('Les notes enregistrées ont un format invalide.')
  }

  return parsedNotes
}

function isNoteRecordArray(value: unknown): value is NoteRecord[] {
  return Array.isArray(value) && value.every(isNoteRecord)
}

function isNoteRecord(value: unknown): value is NoteRecord {
  if (typeof value !== 'object' || value === null) return false

  const note = value as Record<string, unknown>
  return (
    typeof note.id === 'number' &&
    Number.isSafeInteger(note.id) &&
    typeof note.titre === 'string' &&
    typeof note.description === 'string' &&
    typeof note.user_id === 'number' &&
    Number.isSafeInteger(note.user_id)
  )
}