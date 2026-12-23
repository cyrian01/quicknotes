import { useEffect, useRef, useState } from 'react'
import Joimg from '../assets/jo.jpg'

interface NavbarProps {
  onCreateClick?: () => void
  onProfileClick?: () => void
  onLogout?: () => void
}

function Navbar({ onCreateClick, onProfileClick, onLogout }: NavbarProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const profileButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isProfileMenuOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setIsProfileMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false)
        profileButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isProfileMenuOpen])

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-12 items-center justify-between bg-violet-600 px-3 shadow-sm backdrop-blur sm:px-6">
      <a
        href="/"
        className="truncate font-[var(--heading)] text-xl font-bold text-white"
      >
        Quicknotes
      </a>

      <div className="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onCreateClick}
          className="cursor-pointer rounded-md bg-violet-50 px-4 py-2 text-sm font-medium text-violet-600 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:px-6"
        >
          Créer
        </button>

        <div className="relative" ref={profileMenuRef}>
          <button
            ref={profileButtonRef}
            type="button"
            aria-label="Ouvrir le menu du profil"
            aria-haspopup="menu"
            aria-expanded={isProfileMenuOpen}
            onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
          >
            <img
              src={Joimg}
              alt=""
              className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
            />
          </button>

          {isProfileMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 min-w-48 overflow-hidden rounded-lg bg-white py-1 text-sm text-gray-700 shadow-lg ring-1 ring-black/10"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsProfileMenuOpen(false)
                  onProfileClick?.()
                }}
                className="block w-full px-4 py-2.5 text-left hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none"
              >
                Mon Profil
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsProfileMenuOpen(false)
                  onLogout?.()
                }}
                className="block w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
              >
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
