import { Link } from "react-router-dom";
import { PageShell } from "../../components/PageShell";
import { LEGAL_UPDATED, useLegalMeta } from "./legal";

export function PrivacyPage() {
  useLegalMeta(
    "Privacy Policy",
    "How Bromote collects, uses, shares, and retains information, including X account data, authentication tokens, and verification records."
  );

  return (
    <PageShell
      title="Privacy Policy"
      lede="This Privacy Policy explains what information Bromote collects, why we collect it, how it is used, and the choices available to users."
    >
      <p className="legal-updated">Last updated: {LEGAL_UPDATED}</p>

      <article className="legal-article mt-8">
        <h2>Information Users Provide</h2>
        <p>Depending on how you use Bromote, you may provide:</p>
        <ul>
          <li>account information from the onboarding flow;</li>
          <li>project and campaign information, including links;</li>
          <li>messages you send to Bromote and support requests.</li>
        </ul>
        <p>
          During onboarding you may optionally share your name and email address, with explicit
          consent, to receive launch and product updates. Providing this information is
          optional and is not required to use Bromote.
        </p>

        <h2>Information Received From X</h2>
        <p>After you connect via X OAuth, Bromote may receive:</p>
        <ul>
          <li>X user ID;</li>
          <li>username and display name;</li>
          <li>profile image;</li>
          <li>public account information made available through X;</li>
          <li>public post information used for verification;</li>
          <li>OAuth access and refresh tokens where provided and required to maintain the connection.</li>
        </ul>
        <p>
          Bromote does not request or receive your X email address. X usernames can change, so
          your X user ID is used as the stable identity for your Bromote account.
        </p>

        <h2>Authentication Tokens</h2>
        <ul>
          <li>OAuth tokens are used server-side only.</li>
          <li>Tokens are stored securely, encrypted at rest.</li>
          <li>Tokens are not intentionally exposed to frontend JavaScript.</li>
          <li>Tokens are never sold.</li>
          <li>
            Tokens are not used to publish content, unless you explicitly authorize a future
            feature that requires it.
          </li>
        </ul>
        <p>
          Bromote does not automatically publish Genesis posts on behalf of users. Users
          manually review and publish their posts on X.
        </p>

        <h2>Bromote Activity Data</h2>
        <p>To operate the platform, Bromote records activity such as:</p>
        <ul>
          <li>credit transactions;</li>
          <li>Genesis redemption status;</li>
          <li>campaign activity;</li>
          <li>verification history;</li>
          <li>connected account history;</li>
          <li>account status.</li>
        </ul>

        <h2>Technical Information</h2>
        <p>Bromote processes standard technical information needed to run a web service:</p>
        <ul>
          <li>IP address;</li>
          <li>browser and device information;</li>
          <li>timestamps and server logs;</li>
          <li>security-related information, such as rate-limit and abuse-prevention signals.</li>
        </ul>
        <p>
          Bromote does not use advertising trackers, fingerprinting, or third-party analytics
          cookies. The only cookie set by Bromote is a strictly necessary session cookie used
          to keep you signed in. Theme preference is stored locally in your browser.
        </p>

        <h2>Why Bromote Uses Data</h2>
        <p>Data is used to:</p>
        <ul>
          <li>authenticate users and connect X accounts;</li>
          <li>operate Bromote, verify promotions, and award credits;</li>
          <li>prevent duplicate redemption, fraud, and abuse;</li>
          <li>provide support and secure the platform;</li>
          <li>improve the Service;</li>
          <li>comply with legal requirements.</li>
        </ul>

        <h2>Legal Basis</h2>
        <p>
          Where laws such as the GDPR apply, Bromote processes personal information on the
          basis of performance of the contract with you (operating your account and the
          Service), legitimate interests (security, fraud prevention, and improving the
          Service), consent where required (for example, marketing emails), and legal
          obligation where applicable.
        </p>

        <h2>Data Sharing</h2>
        <p>
          Bromote does not sell personal data. Data is shared only as required with
          infrastructure and database hosting providers, X (to operate the connection and
          verify posts), security and service providers, and legal authorities where required
          by law.
        </p>

        <h2>Public Information</h2>
        <p>
          Information you publish publicly on X remains public according to X&rsquo;s settings
          and policies. Bromote may process public posts where necessary to verify campaign
          activity.
        </p>

        <h2>Data Retention</h2>
        <p>
          Bromote retains personal information only for as long as reasonably necessary for
          the purposes described in this Policy, including account operation, security, fraud
          prevention, dispute resolution, and legal obligations.
        </p>
        <p>
          Some credit and fraud-prevention records may remain after account deletion where
          reasonably necessary, for example to prevent duplicate Genesis redemptions. Retained
          records are limited to what is necessary for those purposes.
        </p>

        <h2>Account Disconnection</h2>
        <p>
          Signing out of Bromote ends your active Bromote session. It does not by itself revoke
          Bromote&rsquo;s authorization to your X account. You may revoke Bromote&rsquo;s
          access separately through X&rsquo;s connected-app settings. You may also request
          deletion of your Bromote account through the{" "}
          <Link to="/delete-account">Delete Account</Link> process.
        </p>
        <p>
          Signing out does not erase historical transactions or already verified promotions.
        </p>

        <h2>Account Deletion</h2>
        <p>
          You can request deletion of your Bromote account as described on the{" "}
          <Link to="/delete-account">Delete Account</Link> page.
        </p>

        <h2>User Rights</h2>
        <p>
          Depending on applicable law, you may request access, correction, deletion,
          restriction, objection, or portability of your personal information. Requests can be
          sent through the contact details below.
        </p>

        <h2>Security</h2>
        <p>
          Bromote applies reasonable technical and organizational measures, including encrypted
          server-side token storage and HttpOnly session cookies. No method of transmission or
          storage is completely secure, so absolute security cannot be guaranteed.
        </p>

        <h2>Children</h2>
        <p>
          Bromote is not intended for persons under 18, and users must be at least 18 years
          old.
        </p>

        <h2>International Processing</h2>
        <p>
          Data may be processed in the jurisdictions where Bromote&rsquo;s service
          infrastructure operates, subject to applicable safeguards.
        </p>

        <h2>Third-Party Services</h2>
        <p>
          X and other external services linked from Bromote have their own privacy policies.
          This Policy covers Bromote only.
        </p>

        <h2>Changes to Privacy Policy</h2>
        <p>
          This Policy may be updated as Bromote evolves. When it changes, the Last Updated
          date above will change.
        </p>

        <h2>Contact</h2>
        <p>
          For privacy questions or requests: [CONTACT DETAILS TO BE ADDED]. See also the{" "}
          <Link to="/contact">Contact</Link> page.
        </p>
      </article>
    </PageShell>
  );
}
