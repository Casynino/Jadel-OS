"use client";
import { useEffect } from "react";
import { MessageCircle } from "lucide-react";

export function SendOnWhatsApp({ href, auto }: { href: string; auto: boolean }) {
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => { window.location.href = href; }, 1500);
    return () => clearTimeout(t);
  }, [auto, href]);
  return (
    <a href={href} className="btn btn-whatsapp">
      <MessageCircle className="h-[18px] w-[18px]" aria-hidden /> Send order on WhatsApp
    </a>
  );
}
