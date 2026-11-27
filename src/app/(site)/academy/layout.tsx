import { BrandNav } from "@/components/BrandNav";

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-brand="academy">
      <BrandNav brand="academy" />
      {children}
    </div>
  );
}
