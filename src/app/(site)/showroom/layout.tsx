import { BrandNav } from "@/components/BrandNav";

export default function ShowroomLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-brand="showroom" className="bg-white">
      <BrandNav brand="showroom" />
      {children}
    </div>
  );
}
