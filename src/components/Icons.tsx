import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Stroke({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Sprout = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 21v-9.2" />
    <path d="M12 15.5c-4 0-7-3.1-7-7.1 0-.9.2-1.8.6-2.6 4.1.7 6.4 3.8 6.4 7.4Z" />
    <path d="M12 13.2c0-3.9 2.2-6.9 6.4-7.4.4.8.6 1.7.6 2.6 0 4-3 7.1-7 7.1Z" />
    <path d="M8 21h8" />
  </Stroke>
);

export const ArrowRight = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M4 12h16" />
    <path d="m14 6 6 6-6 6" />
  </Stroke>
);

export const Settings = (props: IconProps) => <Stroke {...props}><path d="m9.5 3 .6-1h3.8l.6 2 1.6.9 1.9-.5 1.9 3.3-1.4 1.6v1.8l1.4 1.6-1.9 3.3-1.9-.5-1.6.9-.6 2h-3.8l-.6-2-1.6-.9-1.9.5-1.9-3.3 1.4-1.6V9.3L4.1 7.7 6 4.4l1.9.5L9.5 4V3Z" transform="translate(0 1.5)"/><circle cx="12" cy="11.7" r="3"/></Stroke>;
export const Pencil = (props: IconProps) => <Stroke {...props}><path d="m15 5 4 4M4 20l4.8-1L20 7.8a2.8 2.8 0 0 0-4-4L4.9 15Z" /></Stroke>;
export const Trash = (props: IconProps) => <Stroke {...props}><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v8m4-8v8" /></Stroke>;
export const Eye = (props: IconProps) => <Stroke {...props}><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></Stroke>;
export const LinkIcon = (props: IconProps) => <Stroke {...props}><path d="m10 13 4-4m-5 6-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" /></Stroke>;
export const ArrowUp = (props: IconProps) => <Stroke {...props}><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></Stroke>;
export const ArrowDown = (props: IconProps) => <Stroke {...props}><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></Stroke>;
export const Chart = (props: IconProps) => <Stroke {...props}><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-5m4 5V8m4 8v-3" /></Stroke>;
export const Shield = (props: IconProps) => <Stroke {...props}><path d="M12 3 5 6v5.5c0 4.3 2.9 7.6 7 9.5 4.1-1.9 7-5.2 7-9.5V6l-7-3Z" /><path d="m9.2 12 2 2 3.8-4" /></Stroke>;
export const Basket = (props: IconProps) => <Stroke {...props}><path d="M4 10h16l-1.6 8.2a2 2 0 0 1-2 1.6H7.6a2 2 0 0 1-2-1.6Z" /><path d="M8 10c0-3.6 1.7-6 4-6s4 2.4 4 6" /><path d="M10 14v2.5m4-2.5v2.5" /></Stroke>;

export const ArrowUpRight = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Stroke>
);

export const Check = (props: IconProps) => (
  <Stroke strokeWidth={2} {...props}>
    <path d="m4.5 12.5 4.5 4.5L19.5 6.5" />
  </Stroke>
);

export const Plus = (props: IconProps) => (
  <Stroke strokeWidth={1.8} {...props}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </Stroke>
);

export const Menu = (props: IconProps) => (
  <Stroke strokeWidth={1.9} {...props}>
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h11" />
  </Stroke>
);

export const Close = (props: IconProps) => (
  <Stroke strokeWidth={1.9} {...props}>
    <path d="m6 6 12 12" />
    <path d="m18 6-12 12" />
  </Stroke>
);

export const Lock = (props: IconProps) => (
  <Stroke {...props}>
    <rect x="4" y="10.5" width="16" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <path d="M12 15v2" />
  </Stroke>
);

export const BookOpen = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 6.8C10.5 5.6 8.6 5 6.3 5H3.5v12.5h3.2c2 0 3.8.6 5.3 1.7 1.5-1.1 3.3-1.7 5.3-1.7h3.2V5h-2.8c-2.3 0-4.2.6-5.7 1.8Z" />
    <path d="M12 6.8v12.4" />
  </Stroke>
);

export const Sun = (props: IconProps) => (
  <Stroke {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
  </Stroke>
);

export const Pot = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M4.5 10h15l-1.6 8.2a2 2 0 0 1-2 1.6H8.1a2 2 0 0 1-2-1.6Z" />
    <path d="M3 10h18" />
    <path d="M12 10V6" />
    <path d="M12 7.5c-2.4 0-4.2-1.9-4.2-4.2 2.4 0 4.2 1.8 4.2 4.2Z" />
    <path d="M12 7c0-2 1.2-3.5 3.2-3.7" />
  </Stroke>
);

export const Seedling = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 21v-8" />
    <path d="M12 16c-3.6 0-6.3-2.8-6.3-6.4 0-.8.2-1.6.5-2.3C9.9 8 12 10.8 12 14Z" />
    <path d="M12 13.5c0-3.5 2-6.2 5.8-6.6.3.7.5 1.5.5 2.3 0 3.6-2.7 6.3-6.3 6.3Z" />
  </Stroke>
);

export const Heart = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20Z" />
  </Stroke>
);

export const Mail = (props: IconProps) => (
  <Stroke {...props}>
    <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" />
    <path d="m3.5 6.5 8.5 6 8.5-6" />
  </Stroke>
);

export const Sparkle = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 3.5c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" />
    <path d="M19 16.5c.2 1.7 1 2.5 2.7 2.7-1.7.2-2.5 1-2.7 2.7-.2-1.7-1-2.5-2.7-2.7 1.7-.2 2.5-1 2.7-2.7Z" />
  </Stroke>
);

export const Droplet = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 3.2s5.8 5.7 5.8 10.1a5.8 5.8 0 1 1-11.6 0C6.2 8.9 12 3.2 12 3.2Z" />
    <path d="M9.5 13.6a2.6 2.6 0 0 0 2.6 2.6" />
  </Stroke>
);

export const Leaf = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M20 4c-8 0-14 3.6-14 9.5A6.5 6.5 0 0 0 12.5 20C18.4 20 20 11.5 20 4Z" />
    <path d="M4.5 20c1.5-5 5-9 12-12" />
  </Stroke>
);

export const WhatsApp = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.25 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.79.97-.14.16-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.09-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z" />
  </svg>
);

export const Instagram = (props: IconProps) => (
  <Stroke {...props}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17.2 6.8h.01" strokeWidth={2.4} />
  </Stroke>
);

export const TikTok = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M16.6 2h-3.1v13.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .9.1V9.5a5.9 5.9 0 0 0-.9-.1 5.8 5.8 0 1 0 5.8 5.8V8.7a7 7 0 0 0 4 1.3V6.9a4 4 0 0 1-4-4V2Z" />
  </svg>
);

export const Facebook = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.5V13h2.8v8h3.2Z" />
  </svg>
);

export function SocialIcon({
  network,
  className,
}: {
  network: "instagram" | "tiktok" | "facebook";
  className?: string;
}) {
  if (network === "instagram") return <Instagram className={className} />;
  if (network === "tiktok") return <TikTok className={className} />;
  return <Facebook className={className} />;
}
