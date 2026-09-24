import Reveal from './Reveal';

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  light = false,
}: SectionHeadingProps) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <p className={`mb-3 text-sm font-semibold uppercase tracking-wide2 ${light ? 'text-gold-300' : 'text-gold-600'}`}>
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-3xl font-bold leading-tight md:text-4xl ${
          light ? 'text-white' : 'text-charcoal-900'
        } text-balance`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-relaxed ${light ? 'text-white/70' : 'text-charcoal-500'}`}>
          {description}
        </p>
      )}
    </Reveal>
  );
}
