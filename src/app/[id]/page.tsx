type Props = {
  params: Promise<{ id: string }>;
};

export default async function TokenSetPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-4">
        <h1 className="text-2xl font-semibold">Token set: {id}</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Shareable template page. Renders the saved token set with OKLCH and
          RGB values, full ramps, contrast matrix, and export downloads.
        </p>
        <p className="text-sm text-zinc-500">
          Phase 4. Firestore fetch goes here.
        </p>
      </div>
    </main>
  );
}
