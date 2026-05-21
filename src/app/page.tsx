export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight">
          tokens.shankar.design
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          A guided design token generator. Pick a brand color, walk through the
          wizard, get a complete accessible token set.
        </p>
        <p className="text-sm text-zinc-500">
          Scaffold in place. Wizard coming in phase 2.
        </p>
      </div>
    </main>
  );
}
