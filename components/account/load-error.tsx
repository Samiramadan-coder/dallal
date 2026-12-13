// A list that couldn't be loaded (API down): never an empty state that would
// look like the user has nothing
export default function AccountLoadError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground"
    >
      {message}
    </div>
  );
}
