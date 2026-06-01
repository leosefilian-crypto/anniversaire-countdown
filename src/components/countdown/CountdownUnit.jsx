export default function CountdownUnit({ value, label }) {
  const digits = String(value).padStart(2, '0').split('');

  return (
    <div className="group flex flex-col items-center gap-2 sm:gap-4">
      <div className="relative flex items-center justify-center h-[13vw] sm:h-[10vw] md:h-[8.5vw] lg:h-[7vw]">
        <div className="absolute inset-0 blur-2xl bg-primary/0 group-hover:bg-primary/5 transition-all duration-700 rounded-2xl" />
        <span
          className="font-display text-foreground leading-none
            text-[13vw] sm:text-[10vw] md:text-[8.5vw] lg:text-[7vw]
            group-hover:drop-shadow-[0_0_40px_rgba(201,100,120,0.3)]"
          style={{
            fontVariantNumeric: 'tabular-nums',
            fontFeatureSettings: '"tnum" 1',
            display: 'inline-block',
            width: '2.2ch',
            textAlign: 'center',
            lineHeight: '1',
          }}
        >
          {digits.join('')}
        </span>
      </div>
      <span className="font-body font-extralight text-muted-foreground tracking-[0.3em] uppercase text-center
        text-[10px] sm:text-xs md:text-sm">
        {label}
      </span>
    </div>
  );
}