export default function BrowsePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-4">
        <h1 className="text-2xl font-semibold">Browse</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Gallery of publicly saved token sets. Filterable by framework, number
          of colors, dark mode support.
        </p>
        <p className="text-sm text-zinc-500">
          Phase 4. Firestore query goes here.
        </p>
      </div>
    </main>
  );
}
