/**
 * Signature device: a PCB-silkscreen style section label — mono, uppercase,
 * bracketed, followed by a thin "trace" rule. Label text comes from store.json.
 */
export default function SectionTag({ children, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
        [ {children} ]
      </span>
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      <span className="h-1.5 w-1.5 rounded-full border border-accent/60" aria-hidden="true" />
    </div>
  );
}
