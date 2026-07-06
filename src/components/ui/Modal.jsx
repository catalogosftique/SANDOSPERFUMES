export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6"
      onClick={onClose}
    >
      <div
        className={`bg-charcoal border border-line-strong w-full ${maxWidth} p-8 relative max-h-[85vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-5 text-muted hover:text-gold text-xl leading-none"
        >
          ×
        </button>
        {title && (
          <h2 className="font-serif text-2xl mb-6 pr-6">{title}</h2>
        )}
        {children}
      </div>
    </div>
  );
}
