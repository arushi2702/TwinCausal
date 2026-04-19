type StatusPillProps = {
  connected: boolean;
};

export function StatusPill({ connected }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.16em] ${
        connected
          ? "bg-[#d8f36a] text-[#10251b]"
          : "bg-[#f5d7c8] text-[#6d2f1f]"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          connected ? "bg-[#173f2a]" : "bg-[#b95031]"
        }`}
      />
      {connected ? "Live API" : "Offline"}
    </span>
  );
}
