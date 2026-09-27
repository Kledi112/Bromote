import { Link } from "react-router-dom";
import { PageShell } from "../../components/PageShell";
import { LEGAL_UPDATED, useLegalMeta } from "./legal";

export function DeleteAccountPage() {
  useLegalMeta(
    "Delete Account",
    "How to request deletion of your Bromote account and associated personal data, and what may be retained."
  );

  return (
    <PageShell
      title="Delete Your Bromote Account"
      lede="You can request deletion of your Bromote account and associated personal data."
    >
      <p className="legal-updated">Last updated: {LEGAL_UPDATED}</p>

      <article className="legal-article mt-8">
        <h2>How to request deletion</h2>
        <p>
          There is currently no self-serve delete button in the product. Account deletion
          requests can be submitted through: [DELETION CONTACT METHOD TO BE ADDED]
        </p>

        <h2>What deletion normally covers</h2>
        <ul>
          <li>your account profile;</li>
          <li>connected X authentication data where applicable, including stored OAuth tokens;</li>
          <li>project and account information no longer required;</li>
          <li>active sessions.</li>
        </ul>

        <h2>What may be retained</h2>
        <p>
          Where reasonably necessary, Bromote may retain limited records for fraud prevention,
          legal obligations, security, dispute resolution, and duplicate redemption
          prevention &mdash; for example credit transaction audit records, fraud-prevention
          identifiers, duplicate Genesis redemption protection, legal records, security logs,
          and dispute records.
        </p>
        <p>Retained records are limited to what is necessary for those purposes.</p>

        <h2>Your X account</h2>
        <p>
          You may separately revoke Bromote&rsquo;s access to your X account at any time
          through X&rsquo;s connected-app settings. Revoking access there stops future use of
          the connection; it does not delete your Bromote account &mdash; use the deletion
          request above for that.
        </p>
        <p>
          Account deletion does not delete posts you have already published on X. Public posts
          can only be removed through X itself.
        </p>

        <h2>Questions</h2>
        <p>
          Details on data handling are in the <Link to="/privacy">Privacy Policy</Link>. For
          anything else, see <Link to="/contact">Contact</Link>.
        </p>
      </article>
    </PageShell>
  );
}
