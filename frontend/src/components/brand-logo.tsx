/**
 * Single source of truth for the brand mark.
 *
 * The artwork lives in `public/brand-logo.svg`, which is also wired up as the
 * site favicon in `src/app/[locale]/layout.tsx`. Change the logo in that one
 * file and it updates everywhere (header, sidebar, favicon).
 */
type BrandLogoProps = {
  size?: number;
  className?: string;
};

export default function BrandLogo({ size = 32, className = "" }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG brand mark
    <img
      src="/brand-logo.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}
