import {
  EAGLE_BODY,
  EAGLE_HEAD,
  EAGLE_MIRROR,
  EAGLE_WING,
} from "@/lib/eagle";

export function EagleMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="currentColor"
      className={className}
    >
      <path d={EAGLE_WING} />
      <path d={EAGLE_WING} transform={EAGLE_MIRROR} />
      <path d={EAGLE_HEAD} fillRule="evenodd" />
      <path d={EAGLE_BODY} />
    </svg>
  );
}

/** Eagle and wordmark. Size it with a font size on the wrapper. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.22em] ${className}`}>
      <EagleMark className="h-[1.75em] w-[1.75em] text-flag" />
      <span className="display leading-none text-ink">Pigin</span>
    </span>
  );
}

/** One wing, cropped to its feathers, to sit behind a green band of the flag. */
export function EagleWing({
  side,
  className = "",
}: {
  side: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="74.5 6 46 85"
      fill="currentColor"
      className={`${side === "left" ? "-scale-x-100" : ""} ${className}`}
    >
      <path d={EAGLE_WING} />
    </svg>
  );
}

/** A strip of adire cloth. Tint it with a text colour, size it with a height. */
export function Adire({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`adire ${className}`} />;
}
