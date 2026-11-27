import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/format";

export function WhatsAppButton({ number, text, label = "Enquire on WhatsApp", className = "" }: { number?: string; text: string; label?: string; className?: string }) {
  const href = whatsappLink(number, text);
  if (!href) return null; // hidden until JADEL supplies an official WhatsApp number
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className={`btn btn-whatsapp ${className}`}>
      <MessageCircle className="h-[18px] w-[18px]" aria-hidden /> {label}
    </a>
  );
}
