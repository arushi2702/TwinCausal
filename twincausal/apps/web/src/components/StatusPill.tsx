type StatusPillProps = {
  connected: boolean;
};

export function StatusPill({ connected }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.16em] ${
        connected
          ? "bg-[#dde7f2] text-[#24364f]"
          : "bg-[#f3dddd] text-[#7b3a3a]"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          connected ? "bg-[#24364f]" : "bg-[#b85c5c]"
        }`}
      />
      {connected ? "Live API" : "Offline"}
    </span>
  );
}
