import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/format";

export function WhatsAppButton({ number, text, label = "Enquire on WhatsApp", className = "" }: { number?: string; text: string; label?: string; className?: string }) {
  const href = whatsappLink(number, text);
  if (!href) return null; // hidden until JADEL supplies an official WhatsApp number
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#1f9d55] px-5 text-sm font-semibold text-white hover:bg-[#188a49] ${className}`}>
      <MessageCircle className="h-4 w-4" aria-hidden /> {label}
    </a>
  );
}
