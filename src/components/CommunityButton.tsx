import type { ReactNode } from "react";
import { COMMUNITY_CTA_LABEL } from "@/config";
import { useSiteLinks } from "@/data/GardenContext";
import { cn } from "@/utils/cn";
import { WhatsApp } from "./Icons";

type ActionProps = { onOpenCommunity: () => void; className: string; label?: string; children: ReactNode };

/**
 * Enlace o botón de la comunidad.
 * Con invitación de WhatsApp publicada abre el grupo en una pestaña nueva;
 * sin enlace, abre el panel de la comunidad.
 */
export function CommunityAction({ onOpenCommunity, className, label, children }: ActionProps) {
  const { whatsapp: link } = useSiteLinks();
  if (link) {
    return <a href={link} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>{children}</a>;
  }
  return <button type="button" onClick={onOpenCommunity} aria-haspopup="dialog" className={className}>{children}</button>;
}

export default function CommunityButton({ onOpenCommunity, className, label = COMMUNITY_CTA_LABEL }: Omit<ActionProps, "children" | "className"> & { className?: string }) {
  return (
    <CommunityAction onOpenCommunity={onOpenCommunity} className={cn("garden-btn secondary", className)} label={`${label} en WhatsApp`}>
      <WhatsApp className="community-icon" />
      <span>{label}</span>
    </CommunityAction>
  );
}
