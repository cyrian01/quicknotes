
import { FaPen, FaTrash } from 'react-icons/fa'

interface NoteProps {
  title: string
  description: string
  onEdit: () => void
  onDelete: () => void
}

function Note({ title, description, onEdit, onDelete }: NoteProps) {

  return (
    <>
      <div className="cardNote group flex w-full min-w-0 max-w-full flex-col gap-2 rounded-sm border border-gray-100 bg-white p-3 transition hover:shadow-sm sm:p-4 lg:max-w-60">
        <div className="cardHeader flex min-w-0 items-start justify-between gap-3">
            <h3 className="text-sm font-bold text-gray-900">{title}</h3>
            <div className="cardAction visible flex gap-1 text-xs text-gray-300 opacity-100 transition-opacity sm:invisible sm:opacity-0 sm:group-hover:visible sm:group-hover:opacity-100 sm:group-focus-within:visible sm:group-focus-within:opacity-100">
                <span className="group/pen relative inline-flex">
                  <button
                    type="button"
                    aria-label={`Modifier ${title}`}
                    title="Modifier"
                    onClick={onEdit}
                    className="cursor-pointer hover:text-violet-600"
                  >
                    <FaPen aria-hidden="true" />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover/pen:opacity-100"
                  >
                    Modifier
                  </span>
                </span>
                <span className="group/trash relative inline-flex">
                  <button
                    type="button"
                    aria-label={`Supprimer ${title}`}
                    title="Supprimer"
                    onClick={onDelete}
                    className="cursor-pointer hover:text-red-600"
                  >
                    <FaTrash aria-hidden="true" />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover/trash:opacity-100"
                  >
                    Supprimer
                  </span>
                </span>
            </div>
        </div>
        <p className="break-words whitespace-pre-wrap text-xs text-gray-600">
            {description}
        </p>
      </div>
    </>
  )
}

export default Note
