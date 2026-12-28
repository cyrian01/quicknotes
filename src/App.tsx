import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Login from './components/Login'
import Notes, { type NoteModal } from './components/Notes'
import Register from './components/Register'
import { getCurrentUser, logoutUser, type User } from './services/auth'

function App() {
  const [noteModal, setNoteModal] = useState<NoteModal>(null)
  const [user, setUser] = useState<User | null>(() => getCurrentUser())
  const [pathname, setPathname] = useState(window.location.pathname)

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const isPublicPath = pathname === '/login' || pathname === '/register'
    const targetPath = user ? '/' : isPublicPath ? pathname : '/login'

    if (targetPath !== pathname) {
      window.history.replaceState(null, '', targetPath)
      setPathname(targetPath)
    }
  }, [pathname, user])

  function navigate(path: string) {
    window.history.pushState(null, '', path)
    setPathname(path)
  }

  if (!user) {
    if (pathname === '/register') {
      return <Register onRegister={setUser} />
    }
    if (pathname === '/login') {
      return <Login onLogin={setUser} />
    }
    return null
  }

  if (pathname === '/login' || pathname === '/register') return null

  return (
    <>
      <Navbar
        onCreateClick={() => setNoteModal({ mode: 'create' })}
        onLogout={() => {
          logoutUser()
          setUser(null)
          navigate('/login')
        }}
      />
      <Notes
        key={user.id}
        user={user}
        noteModal={noteModal}
        onCloseModal={() => setNoteModal(null)}
        onEditNote={(note) => setNoteModal({ mode: 'edit', note })}
      />
    </>
  )
}

export default App
