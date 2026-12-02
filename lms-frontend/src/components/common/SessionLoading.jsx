export function SessionLoading() {
  return (
    <main className="session-placeholder" role="status">
      <span className="session-placeholder__pulse" aria-hidden="true" />
      <h1>Chargement de la session…</h1>
    </main>
  );
}
