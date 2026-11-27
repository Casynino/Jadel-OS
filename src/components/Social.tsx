import type { Settings } from "@/lib/settings";

const NETWORKS = [
  { key: "facebook_url", label: "Academy on Facebook" },
  { key: "facebook_shop_url", label: "Shop on Facebook" },
  { key: "instagram_url", label: "Instagram" },
  { key: "tiktok_url", label: "TikTok" },
  { key: "youtube_url", label: "YouTube" },
] as const;

export function SocialLinks({ settings, className = "" }: { settings: Settings; className?: string }) {
  const links = NETWORKS.filter((n) => settings[n.key]);
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {links.map((n) => (
        <li key={n.key}>
          <a href={settings[n.key]} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-sm font-medium text-white/80 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white">
            {n.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
