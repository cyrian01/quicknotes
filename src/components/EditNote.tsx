import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { LuX } from 'react-icons/lu'
import type { NoteRecord } from '../services/services'

interface NoteFormValues {
  title: string
  description: string
}

interface EditNoteProps {
  isOpen: boolean
  noteToEdit: NoteRecord | null
  onClose: () => void
  onSave: (note: NoteFormValues) => boolean
  error: string | null
}

function EditNote({ isOpen, noteToEdit, onClose, onSave, error }: EditNoteProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteFormValues>({
    defaultValues: { title: '', description: '' },
  })

  function handleClose() {
    reset()
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return

    reset(
      noteToEdit
        ? { title: noteToEdit.titre, description: noteToEdit.description }
        : { title: '', description: '' },
    )

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        reset()
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, noteToEdit, onClose, reset])

  if (!isOpen) return null

  function submitNote(values: NoteFormValues) {
    const wasSaved = onSave({
      title: values.title.trim(),
      description: values.description.trim(),
    })
    if (wasSaved) reset()
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-xs sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-note-title"
        className="my-auto w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-7"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="create-note-title" className="text-lg font-bold text-gray-900 sm:text-xl">
            {noteToEdit ? 'Modifier la note' : 'Créer une nouvelle note'}
          </h2>
          <button
            type="button"
            aria-label="Fermer la fenêtre"
            onClick={handleClose}
            className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
          >
            <LuX aria-hidden="true" size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitNote)} className="space-y-5">
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="note-title" className="mb-1.5 block text-sm font-medium text-gray-700">
              Titre
            </label>
            <input
              id="note-title"
              type="text"
              autoFocus
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'note-title-error' : undefined}
              {...register('title', {
                required: 'Le titre est obligatoire.',
                validate: (value) => value.trim().length > 0 || 'Le titre est obligatoire.',
              })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.title && (
              <p id="note-title-error" role="alert" className="mt-1 text-sm text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="note-description" className="mb-1.5 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="note-description"
              rows={5}
              {...register('description')}
              className="w-full resize-y rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="w-full cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:w-auto"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-md bg-violet-600 px-4 py-2.5 text-sm font-medium text-violet-50 transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:w-auto"
            >
              {noteToEdit ? 'Modifier' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditNote