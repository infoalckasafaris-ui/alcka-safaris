import { SITE_NAME } from '@/lib/seo';
import { BRAND_LOGO, type BrandLogoVariant } from '@/lib/brand';

type BrandLogoProps = {
  variant?: BrandLogoVariant;
  className?: string;
};

export default function BrandLogo({ variant = 'white', className = '' }: BrandLogoProps) {
  return (
    <img
      src={BRAND_LOGO[variant]}
      alt={SITE_NAME}
      width={800}
      height={489}
      decoding="async"
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}
