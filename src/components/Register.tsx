import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { registerUser, type User } from '../services/auth'

interface RegisterFormValues {
  nom: string
  email: string
  password: string
  passwordConfirmation: string
}

interface RegisterProps {
  onRegister: (user: User) => void
}

function Register({ onRegister }: RegisterProps) {
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>()

  async function submitRegistration(values: RegisterFormValues) {
    setError(null)
    try {
      onRegister(await registerUser(values.nom, values.email, values.password))
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'La création du compte a échoué.',
      )
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-9">
        <a href="/" className="font-[var(--heading)] text-xl font-bold text-violet-700">
          Quicknotes
        </a>
        <h1 className="mt-8 text-2xl font-bold text-gray-900">Créer un compte</h1>
        <p className="mt-2 text-sm text-gray-600">Inscrivez-vous pour créer vos notes personnelles.</p>

        <form onSubmit={handleSubmit(submitRegistration)} className="mt-7 space-y-5">
          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium text-gray-700">
              Nom
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.nom)}
              {...register('nom', {
                required: 'Le nom est obligatoire.',
                validate: (value) => value.trim().length > 0 || 'Le nom est obligatoire.',
              })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.nom && (
              <p role="alert" className="mt-1 text-sm text-red-600">{errors.nom.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Adresse e-mail
            </label>
            <input
              id="register-email"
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
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Mot de passe
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password', {
                required: 'Le mot de passe est obligatoire.',
                minLength: {
                  value: 8,
                  message: 'Le mot de passe doit contenir au moins 8 caractères.',
                },
              })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.password && (
              <p role="alert" className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password-confirmation"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Confirmer le mot de passe
            </label>
            <input
              id="register-password-confirmation"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.passwordConfirmation)}
              {...register('passwordConfirmation', {
                required: 'Veuillez confirmer le mot de passe.',
                validate: (value) =>
                  value === getValues('password') || 'Les mots de passe ne correspondent pas.',
              })}
              className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
            {errors.passwordConfirmation && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.passwordConfirmation.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Création du compte…' : 'Créer mon compte'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Vous avez déjà un compte ?{' '}
          <a href="/login" className="font-semibold text-violet-700 hover:text-violet-900">
            Se connecter
          </a>
        </p>
      </section>
    </main>
  )
}

export default Register