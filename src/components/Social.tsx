import type { Settings } from "@/lib/settings";

const NETWORKS = [
  { key: "facebook_url", label: "Facebook" },
  { key: "instagram_url", label: "Instagram" },
  { key: "tiktok_url", label: "TikTok" },
  { key: "youtube_url", label: "YouTube" },
] as const;

export function SocialLinks({ settings, className = "" }: { settings: Settings; className?: string }) {
  const links = NETWORKS.filter((n) => settings[n.key]);
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((n) => (
        <li key={n.key}>
          <a href={settings[n.key]} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10">
            {n.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
