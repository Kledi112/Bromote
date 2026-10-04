/**
 * Bromote Credit token — the official currency mark shown next to credit amounts.
 * Raster asset (gold/navy B coin); the 256px source stays crisp down to 12px UI sizes.
 */
export function CreditToken({ size = 20, label }: { size?: number; label?: string }) {
  return (
    <img
      src="/bromote-token-circle.png"
      width={size}
      height={size}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      draggable={false}
      style={{ display: "inline-block", verticalAlign: "-0.18em", flexShrink: 0 }}
    />
  );
}
