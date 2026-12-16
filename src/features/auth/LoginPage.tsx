import { useState, type SubmitEvent } from 'react'
import { Navigate } from 'react-router'
import { isInvalidCredentials } from './api.ts'
import { useSession, useSignIn } from './hooks.ts'

const inputClass =
  'min-h-11 w-full rounded-lg border border-neutral-300 px-3 text-base'

export function LoginPage() {
  const { data: session, isPending } = useSession()
  const signIn = useSignIn()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (isPending) return null
  if (session) return <Navigate to="/" replace />

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    signIn.mutate({ email: email.trim(), password })
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4"
      >
        <h1 className="text-2xl font-semibold">Present</h1>

        <label className="flex flex-col gap-1">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            autoCapitalize="none"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span>Password</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        </label>

        {signIn.isError && (
          <p role="alert" className="text-red-700">
            {isInvalidCredentials(signIn.error)
              ? 'Wrong email or password.'
              : 'Could not sign in. Check your connection and try again.'}
          </p>
        )}

        <button
          type="submit"
          disabled={signIn.isPending}
          className="min-h-11 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white disabled:opacity-50"
        >
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
