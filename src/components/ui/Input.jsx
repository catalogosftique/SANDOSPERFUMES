export function Field({ label, children }) {
  return (
    <div className="mb-4 text-left">
      <label className="block text-[10.5px] tracking-luxury uppercase text-muted mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full bg-charcoal-2 border border-line-strong focus:border-gold outline-none text-champagne text-sm px-3 py-2.5 transition-colors ${props.className || ''}`}
    />
  );
}

export function Textarea(props) {
  return (
    <textarea
      {...props}
      className={`w-full bg-charcoal-2 border border-line-strong focus:border-gold outline-none text-champagne text-sm px-3 py-2.5 transition-colors ${props.className || ''}`}
    />
  );
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className={`w-full bg-charcoal-2 border border-line-strong focus:border-gold outline-none text-champagne text-sm px-3 py-2.5 transition-colors ${props.className || ''}`}
    >
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3"
    >
      <span
        className={`w-9 h-5 rounded-full flex items-center transition-colors px-0.5 ${
          checked ? 'bg-gold justify-end' : 'bg-line-strong justify-start'
        }`}
      >
        <span className="w-4 h-4 rounded-full bg-graphite" />
      </span>
      {label && <span className="text-xs text-muted">{label}</span>}
    </button>
  );
}
