export default function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'border-line-strong text-muted',
    gold: 'border-gold text-gold-soft',
    danger: 'border-red-800 text-red-400',
    success: 'border-green-800 text-green-400',
  };
  return (
    <span
      className={`inline-block text-[10px] tracking-wide uppercase border px-2 py-1 ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
