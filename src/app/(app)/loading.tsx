export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton mb-2 h-9 w-48" /><div className="skeleton mb-6 h-5 w-72 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card h-[228px] p-6"><div className="skeleton mb-3 h-4 w-20" /><div className="skeleton h-5 w-full" /></div>)}</div>
    </div>
  );
}
