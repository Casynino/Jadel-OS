import { EnquiryForm } from "./EnquiryForm";

export function CustomKitForm() {
  return (
    <EnquiryForm type="CUSTOM_KIT" tone="showroom" submitLabel="Request a custom team kit"
      fields={[
        { name: "name", label: "Your name", required: true },
        { name: "organisation", label: "Club, school or organisation" },
        { name: "phone", label: "Phone / WhatsApp", type: "tel", hint: "Phone or email is required" },
        { name: "email", label: "Email", type: "email" },
        { name: "quantity", label: "Number of players / kits", placeholder: "e.g. 18 players" },
        { name: "productRef", label: "What do you need?", type: "select", options: ["Jerseys only", "Complete kits (shirt, shorts, socks)", "Kits + training wear", "Printing on existing kits", "Not sure yet"] },
        { name: "message", label: "Tell us about your design", type: "textarea", placeholder: "Colours, badge, team name, numbers, sponsor logos, deadline…" },
      ]} />
  );
}

export function BulkOrderForm() {
  return (
    <EnquiryForm type="BULK_ORDER" tone="showroom" submitLabel="Send bulk enquiry"
      fields={[
        { name: "name", label: "Contact name", required: true },
        { name: "organisation", label: "Organisation", required: true },
        { name: "productRef", label: "Customer type", type: "select", options: ["Football club", "School", "Academy", "Sports association", "Corporate organisation", "Wholesale / reseller"] },
        { name: "quantity", label: "Approximate quantity", placeholder: "e.g. 200 units" },
        { name: "phone", label: "Phone / WhatsApp", type: "tel", hint: "Phone or email is required" },
        { name: "email", label: "Email", type: "email" },
        { name: "message", label: "Products and requirements", type: "textarea", placeholder: "Products, sizes, customisation, delivery date, one-off or regular supply…" },
      ]} />
  );
}
