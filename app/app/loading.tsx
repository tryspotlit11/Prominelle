/* Shown inside the app shell the instant a sidebar link is clicked, while
   the next page's data loads. Without it the old page just sits there and
   the click feels dead. Quiet on purpose: same surfaces as Panel, a slow
   shimmer, no spinner. */
export default function AppLoading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading">
      <div className="flex flex-col gap-2">
        <div className="shimmer h-6 w-40 rounded-md bg-white/[0.06]" />
        <div className="shimmer h-4 w-72 max-w-full rounded-md bg-white/[0.05]" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[104px] rounded-[16px] border border-white/[0.07] bg-white/[0.02]" />
        ))}
      </div>
      <div className="h-[280px] rounded-[16px] border border-white/[0.07] bg-white/[0.02]" />
      <div className="h-[200px] rounded-[16px] border border-white/[0.07] bg-white/[0.02]" />
    </div>
  );
}
