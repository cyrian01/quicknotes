import { useState } from 'react'
import Navbar from './components/Navbar'
import Notes, { type NoteModal } from './components/Notes'

function App() {
  const [noteModal, setNoteModal] = useState<NoteModal>(null)

  return (
    <>
      <Navbar onCreateClick={() => setNoteModal({ mode: 'create' })} />
      <Notes
        noteModal={noteModal}
        onCloseModal={() => setNoteModal(null)}
        onEditNote={(note) => setNoteModal({ mode: 'edit', note })}
      />
    </>
  )
}

export default App
