import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import Note from './Note'
import EditNote from './EditNote'
import MessageDialogue from './MessageDialogue'
import { FaSearch } from 'react-icons/fa'
import {
  addNote,
  deleteNote,
  editNote,
  getNotes,
  type NoteRecord,
} from '../services/services'
import type { User } from '../services/auth'

interface NotesProps {
  user: User
  noteModal: NoteModal
  onCloseModal: () => void
  onEditNote: (note: NoteRecord) => void
}

export type NoteModal =
  | { mode: 'create' }
  | { mode: 'edit'; note: NoteRecord }
  | null

interface NoteState {
  notes: NoteRecord[]
  error: string | null
}

interface ToastMessage {
  message: string
}

function Notes({ user, noteModal, onCloseModal, onEditNote }: NotesProps) {
  const [saveError, setSaveError] = useState<string | null>(null)
  const [pendingDeletion, setPendingDeletion] = useState<NoteRecord | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [noteState, setNoteState] = useState<NoteState>(() => {
    try {
      return { notes: getNotes(user.id), error: null }
    } catch (error) {
      return {
        notes: [],
        error: error instanceof Error ? error.message : 'Impossible de charger les notes.',
      }
    }
  })

  useEffect(() => {
    if (!toast) return

    const timeoutId = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timeoutId)
  }, [toast])

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value)
  }

  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase()
  const filteredNotes = noteState.notes.filter((note) =>
    `${note.titre}\n${note.description}`.toLocaleLowerCase().includes(normalizedSearchTerm),
  )

  const handleCloseModal = useCallback(() => {
    setSaveError(null)
    onCloseModal()
  }, [onCloseModal])

  function handleSaveNote(values: { title: string; description: string }): boolean {
    try {
      if (noteModal?.mode === 'edit') {
        const updatedNote = editNote(noteModal.note.id, user.id, values.title, values.description)
        setNoteState((currentState) => ({
          ...currentState,
          notes: currentState.notes.map((note) =>
            note.id === updatedNote.id ? updatedNote : note,
          ),
        }))
      } else {
        const createdNote = addNote(user.id, values.title, values.description)
        setNoteState((currentState) => ({
          ...currentState,
          notes: [...currentState.notes, createdNote],
        }))
      }
      setSaveError(null)
      handleCloseModal()
      return true
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Impossible d’enregistrer la note.')
      return false
    }
  }

  function handleDeleteNote() {
    if (!pendingDeletion) return

    try {
      deleteNote(pendingDeletion.id, user.id)
      setNoteState((currentState) => ({
        ...currentState,
        notes: currentState.notes.filter((note) => note.id !== pendingDeletion.id),
      }))
      setPendingDeletion(null)
      setDeleteError(null)
      setToast({ message: `« ${pendingDeletion.titre} » a été supprimée.` })
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Impossible de supprimer la note.')
    }
  }

  const handleCancelDeletion = useCallback(() => {
    setPendingDeletion(null)
    setDeleteError(null)
  }, [])

  return (
    <section className="space-y-6 px-4 py-6 mt-12 sm:px-6">
      <div
        role="search"
        className="group mx-auto flex h-[50px] max-h-[50px] w-full max-w-[500px] items-center gap-3 rounded-lg border border-gray-200 bg-[#fafafa] px-4 shadow-xs transition focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200"
      >
        <label htmlFor="searchInput" className="sr-only">
          Rechercher
        </label>
        <FaSearch
          aria-hidden="true"
          className="shrink-0 text-gray-400 transition-colors group-focus-within:text-violet-600"
        />
        <input
          onChange={handleSearch}
          value={searchTerm}
          type="search"
          name="searchInput"
          id="searchInput"
          placeholder="Rechercher..."
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-gray-900 outline-none ring-0 placeholder:text-gray-400 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none"
        />
      </div>

      <div className="listNotes flex flex-wrap gap-4">
        {filteredNotes.map((note) => (
          <Note
            key={note.id}
            title={note.titre}
            description={note.description}
            onEdit={() => onEditNote(note)}
            onDelete={() => {
              setDeleteError(null)
              setPendingDeletion(note)
            }}
          />
        ))}
        {normalizedSearchTerm && filteredNotes.length === 0 && (
          <p role="status" className="text-sm text-gray-500">
            Aucune note trouvée.
          </p>
        )}
      </div>

      {noteState.error && (
        <p role="alert" className="text-sm text-red-600">
          {noteState.error}
        </p>
      )}

      <EditNote
        isOpen={noteModal !== null}
        noteToEdit={noteModal?.mode === 'edit' ? noteModal.note : null}
        onClose={handleCloseModal}
        onSave={handleSaveNote}
        error={saveError}
      />

      {pendingDeletion && (
        <MessageDialogue
          error={deleteError}
          onCancel={handleCancelDeletion}
          onConfirm={handleDeleteNote}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[70] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-lg bg-green-700 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Fermer la notification"
            onClick={() => setToast(null)}
            className="rounded px-1 text-lg leading-none hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ×
          </button>
        </div>
      )}
    </section>
  )
}

export default Notes
