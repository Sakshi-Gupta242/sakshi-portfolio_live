interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function SectionHeading({ index, eyebrow, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-12 md:mb-16 max-w-2xl">
      <p className="text-[11px] uppercase tracking-editorial text-accent font-medium mb-3">
        {index} &mdash; {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-medium tracking-tight text-ink leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base sm:text-[17px] text-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
