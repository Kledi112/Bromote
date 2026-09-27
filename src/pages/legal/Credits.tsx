import { Link } from "react-router-dom";
import { PageShell } from "../../components/PageShell";
import { LEGAL_UPDATED, useLegalMeta } from "./legal";

export function CreditsPage() {
  useLegalMeta(
    "Bromote Credits",
    "What Bromote credits are, how they are earned and used, the Genesis Pool, and what credits are not."
  );

  return (
    <PageShell
      title="Bromote Credits"
      lede="Bromote credits are how distribution moves through the network. Help other founders get seen, earn credits, and use them when your own project needs distribution."
    >
      <p className="legal-updated">Last updated: {LEGAL_UPDATED}</p>

      <article className="legal-article mt-8">
        <h2>What credits are</h2>
        <p>
          Credits are internal Bromote platform units used to participate in distribution
          campaigns. They measure and move distribution inside the network &mdash; nothing more.
        </p>

        <h2>How credits are earned</h2>
        <p>
          You may earn credits through eligible verified activities, such as Bromoting
          campaigns from other founders. Genesis promotional rewards may also issue credits to
          eligible early users once their post is published and verified.
        </p>
        <p>
          Only genuine, verified activity counts. Likes, reposts, replies, follows, and other
          artificial engagement do not earn credits.
        </p>

        <h2>How credits are used</h2>
        <p>Credits may be allocated to campaigns for:</p>
        <ul>
          <li>new launches;</li>
          <li>existing products;</li>
          <li>product updates;</li>
          <li>announcements;</li>
          <li>waitlists;</li>
          <li>beta releases.</li>
        </ul>

        <h2>What credits are not</h2>
        <ul>
          <li>not money, with no cash value;</li>
          <li>not cryptocurrency;</li>
          <li>not investment assets or securities;</li>
          <li>cannot be withdrawn;</li>
          <li>cannot currently be purchased;</li>
          <li>cannot currently be sold.</li>
        </ul>

        <h2>Credits do not expire by default</h2>
        <p>
          Legitimately earned credits currently remain in your Bromote account until you use
          them, unless they are reversed because of fraud, technical error, duplicate
          redemption, or a violation of the rules.
        </p>
        <p>Bromote may change credit mechanics in the future as the network evolves.</p>

        <h2>Campaign capacity</h2>
        <p>
          Having 1,000 credits does not necessarily mean you can deploy all 1,000 immediately.
          Distribution depends on relevant founders being available to participate.
        </p>

        <h2>Genesis Pool</h2>
        <p>
          The Genesis Pool is a bootstrap mechanism for the first circulating credits: a
          promotional pool that issues credits to eligible early users. It may have a fixed
          total supply and a deadline, and access does not guarantee a reward.
        </p>

        <h2>Fraud and reversals</h2>
        <p>
          Bromote may reverse improperly obtained credits, including credits from fraud,
          duplicate redemptions, technical errors, or rule violations.
        </p>

        <h2>Future changes</h2>
        <p>
          Credit values and mechanics may evolve as Bromote grows. The full legal terms for
          credits are in the <Link to="/terms">Terms of Service</Link>, and the participation
          expectations are in the <Link to="/rules">Rules</Link>.
        </p>
      </article>
    </PageShell>
  );
}
