// White artwork for dark surfaces, black for light ones.
export const BRAND_LOGO = {
  white: '/brand/alcka-logo-white.png',
  black: '/brand/alcka-logo-black.png',
} as const;

export type BrandLogoVariant = keyof typeof BRAND_LOGO;
