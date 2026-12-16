import { useSession, useSignOut } from '../features/auth/hooks.ts'

// Placeholder until the map replaces it.
export function HomePage() {
  const { data: session } = useSession()
  const signOut = useSignOut()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Present</h1>
      <p>Signed in as {session?.user.email}</p>
      <button
        type="button"
        onClick={() => signOut.mutate()}
        disabled={signOut.isPending}
        className="min-h-11 rounded-lg border border-neutral-300 px-4 text-base disabled:opacity-50"
      >
        Sign out
      </button>
    </main>
  )
}
