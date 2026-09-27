import { PageShell } from "../../components/PageShell";
import { LEGAL_UPDATED, useLegalMeta } from "./legal";

const CATEGORIES = ["General", "Privacy", "Legal", "Account deletion", "Security"];

// TODO(operator): fill in the legal operator identity (entity name, address,
// jurisdiction, contact and deletion channels) before meaningful commercial
// activity begins. Placeholders below are user-visible by design; this comment
// is internal only and is never rendered.
export function PublicContactPage() {
  useLegalMeta(
    "Contact",
    "How to reach Bromote with questions, feedback, privacy requests, or legal inquiries."
  );

  return (
    <PageShell
      title="Contact Bromote"
      lede="Questions, feedback, privacy requests, or legal inquiries can be sent to:"
    >
      <p className="legal-updated">Last updated: {LEGAL_UPDATED}</p>

      <article className="legal-article mt-8">
        <p>
          <strong>[CONTACT DETAILS TO BE ADDED]</strong>
        </p>
        <p>Bromote is operated by: [LEGAL ENTITY TO BE ADDED]</p>

        <h2>What you can write about</h2>
        <ul>
          {CATEGORIES.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
        <p>
          Please include enough detail for Bromote to understand and respond to your request.
          Account deletion requests are handled as described on the Delete Account page.
        </p>
      </article>
    </PageShell>
  );
}
