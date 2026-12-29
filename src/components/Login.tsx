import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { loginUser, type User } from '../services/auth'

interface LoginFormValues {
  email: string
  password: string
}

interface LoginProps {
  onLogin: (user: User) => void
}

function Login({ onLogin }: LoginProps) {
  const [error, setError] = useState<string | null>(null)
  const [showForgotMessage, setShowForgotMessage] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>()

  async function submitLogin(values: LoginFormValues) {
    setError(null)
    setShowForgotMessage(false)
    try {
      onLogin(await loginUser(values.email, values.password))
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'La connexion a échoué.')
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-9">
        <a href="/" className="font-[var(--heading)] text-xl font-bold text-violet-700">
          Quicknotes
        </a>
        <h1 className="mt-8 text-2xl font-bold text-gray-900">Connexion</h1>
        <p className="mt-2 text-sm text-gray-600">Connectez-vous pour retrouver vos notes.</p>

        <form onSubmit={handleSubmit(submitLogin)} className="mt-7 space-y-5">
          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-gray-700">
              Adresse e-mail
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email', {
                required: 'L’adresse e-mail est obligatoire.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Veuillez saisir une adresse e-mail valide.',
                },
              })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Mot de passe
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password', { required: 'Le mot de passe est obligatoire.' })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.password && (
              <p role="alert" className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => setShowForgotMessage((shown) => !shown)}
              className="text-sm font-medium text-violet-700 hover:text-violet-900"
            >
              Mot de passe oublié ?
            </button>
          </div>
          {showForgotMessage && (
            <p role="status" className="rounded-md bg-violet-50 px-3 py-2 text-sm text-violet-800">
              La réinitialisation par e-mail nécessite un service d’envoi qui n’est pas configuré.
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Pas encore de compte ?{' '}
          <a href="/register" className="font-semibold text-violet-700 hover:text-violet-900">
            Créer un compte
          </a>
        </p>
      </section>
    </main>
  )
}

export default Login