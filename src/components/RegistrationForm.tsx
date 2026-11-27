import { EnquiryForm } from "./EnquiryForm";
import { BRANCH_OPTIONS } from "@/lib/content";

export function RegistrationForm({ programme }: { programme?: string }) {
  return (
    <EnquiryForm
      type="ACADEMY_REGISTRATION"
      tone="academy"
      submitLabel="Send registration enquiry"
      privacyNote="We only use these details to respond to your enquiry. Children’s details are never published. See our privacy & safeguarding notice."
      fields={[
        { name: "name", label: "Parent or guardian’s name", required: true },
        { name: "playerName", label: "Player’s name", required: true },
        { name: "playerAge", label: "Player’s age", type: "number", required: true },
        { name: "playerGender", label: "Gender", type: "select", options: ["Girl", "Boy", "Prefer not to say"] },
        { name: "branch", label: "Preferred branch", type: "select", options: BRANCH_OPTIONS },
        { name: "phone", label: "Contact number", type: "tel", hint: "Phone or email is required" },
        { name: "email", label: "Email address", type: "email", full: true },
        { name: "message", label: "Message", type: "textarea", defaultValue: programme ? `I’m interested in: ${programme}` : undefined },
        { name: "guardianConsent", label: "I am the player’s parent or legal guardian and I agree to JADEL contacting me about this enquiry.", type: "checkbox" },
      ]}
    />
  );
}
