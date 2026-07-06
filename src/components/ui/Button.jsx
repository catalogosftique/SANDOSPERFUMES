export default function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const base =
    'text-[11.5px] tracking-luxury uppercase font-medium px-6 py-3 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gold text-graphite hover:bg-gold-soft',
    outline: 'border border-gold text-gold-soft hover:bg-gold hover:text-graphite',
    ghost: 'border border-line-strong text-champagne hover:border-gold',
    danger: 'border border-red-900 text-red-400 hover:bg-red-950',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
