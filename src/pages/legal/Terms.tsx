import { Link } from "react-router-dom";
import { PageShell } from "../../components/PageShell";
import { LEGAL_UPDATED, useLegalMeta } from "./legal";

export function TermsPage() {
  useLegalMeta(
    "Terms of Service",
    "The Terms of Service governing access to and use of Bromote, including accounts, X connection, credits, and the Genesis Pool."
  );

  return (
    <PageShell
      title="Terms of Service"
      lede="These Terms of Service govern your access to and use of Bromote, including bromote.app and its related features and services. By using Bromote, connecting an X account, earning or using Bromote credits, or otherwise participating in the Service, you agree to these Terms."
    >
      <p className="legal-updated">Last updated: {LEGAL_UPDATED}</p>

      <article className="legal-article mt-8">
        <h2>About Bromote</h2>
        <p>Bromote is a founder-to-founder distribution platform.</p>
        <p>
          Bromote allows users to discover products and projects, share products they genuinely
          choose to support through their X accounts, earn Bromote credits for eligible activity,
          and use those credits when their own new or existing projects need distribution.
        </p>
        <p>
          Bromote may support new launches, existing products, product updates, waitlists, beta
          releases, announcements, and other eligible campaigns.
        </p>
        <p>
          Bromote facilitates distribution. It does not guarantee exposure, engagement, clicks,
          customers, sales, funding, or any other commercial outcome.
        </p>

        <h2>Eligibility</h2>
        <p>To use Bromote you must:</p>
        <ul>
          <li>be at least 18 years old;</li>
          <li>be legally able to enter into this agreement;</li>
          <li>provide accurate information when creating and using your account;</li>
          <li>not impersonate another person, company, or X account;</li>
          <li>comply with all applicable laws when using the Service.</li>
        </ul>

        <h2>Bromote Accounts and X Connection</h2>
        <p>
          Bromote uses X OAuth to connect your X account. When you connect, Bromote may receive
          your X user ID, username, display name, profile image, relevant public post data, and
          the authentication information required to maintain the connection.
        </p>
        <p>
          X user ID may be used as the stable identity associated with a Bromote account because
          X usernames can change.
        </p>
        <p>
          Signing out of Bromote ends your active Bromote session. It does not by itself revoke
          Bromote&rsquo;s authorization to your X account, and it does not automatically erase
          legitimate historical credit transactions, redemption records, or anti-abuse records.
          You may revoke Bromote&rsquo;s access separately through X&rsquo;s connected-app
          settings. You may also request deletion of your Bromote account through the{" "}
          <Link to="/delete-account">Delete Account</Link> process.
        </p>

        <h2>X Is a Third-Party Service</h2>
        <p>
          Bromote is an independent service and is not owned, operated, endorsed by, or
          affiliated with X Corp.
        </p>
        <ul>
          <li>X has its own Terms and policies, which you remain responsible for following.</li>
          <li>
            X may change its APIs, pricing, permissions, availability, or functionality at any
            time.
          </li>
          <li>
            Bromote is not responsible for X outages, X rate limits, or account restrictions
            imposed by X.
          </li>
        </ul>

        <h2>Posting and User Responsibility</h2>
        <p>
          Bromote may prepare suggested post copy and open the X compose experience, but you
          review the copy, you may edit it freely, and you manually publish the post yourself.
          Bromote does not automatically publish posts on your behalf.
        </p>
        <p>
          You remain solely responsible for what you publish. You should only promote products
          you genuinely choose to share, and you must ensure your posts comply with X rules and
          applicable law, including any disclosure requirements for promotional content.
        </p>

        <h2>Bromote Credits</h2>
        <p>Bromote credits are internal platform units. They:</p>
        <ul>
          <li>are not money and have no cash value;</li>
          <li>are not cryptocurrency;</li>
          <li>are not securities or financial instruments;</li>
          <li>cannot be withdrawn or redeemed for cash;</li>
          <li>cannot currently be purchased;</li>
          <li>cannot currently be sold;</li>
          <li>cannot be transferred outside Bromote;</li>
          <li>may only be earned and used according to Bromote rules.</li>
        </ul>
        <p>
          Bromote credits represent platform utility, not ownership in Bromote and not an
          entitlement to revenue, profit, or future monetary value.
        </p>

        <h2>Changes to Credit Mechanics</h2>
        <p>
          Bromote is still evolving. Bromote may change reward amounts, account tiers,
          eligibility, campaign costs, campaign capacity, credit issuance, distribution rules,
          promotional pools, and scoring methodology.
        </p>
        <p>
          Where practical, Bromote will not retroactively remove legitimately earned credits
          without a valid reason such as fraud, abuse, duplicate redemption, technical error, or
          violation of these Terms.
        </p>

        <h2>Genesis Pool</h2>
        <p>
          The Genesis Pool is a promotional early-user credit pool used to bootstrap the first
          circulating credits. It may have a fixed total supply, a deadline, eligibility
          requirements, per-user rewards, verification requirements, and account activity
          requirements.
        </p>
        <p>
          Access to the Genesis Pool does not guarantee a reward. Rewards may stop when the pool
          is depleted, the Genesis period ends, eligibility is not satisfied, or verification
          fails.
        </p>

        <h2>Promotion Verification</h2>
        <p>Before awarding credits, Bromote may verify:</p>
        <ul>
          <li>that the post exists and is public;</li>
          <li>that the post author matches the connected X user;</li>
          <li>the post timestamp;</li>
          <li>that required campaign information is present;</li>
          <li>duplicate use and duplicate redemption;</li>
          <li>account eligibility and campaign eligibility.</li>
        </ul>
        <p>
          Clicking a Post on X button does not constitute completion of a promotion. A promotion
          may need to be successfully published and verified before credits are awarded.
        </p>

        <h2>No Engagement Pods</h2>
        <p>Bromote is not an engagement pod.</p>
        <p>Bromote does not reward users simply for likes, reposts, replies, follows, or artificial engagement.</p>
        <p>
          You may not use Bromote to coordinate artificial engagement or manipulate platform
          metrics.
        </p>

        <h2>Campaigns</h2>
        <p>
          Credits may be allocated to campaigns for existing products, new launches, product
          updates, waitlists, beta releases, announcements, and other approved campaigns.
          Bromote may review or reject campaigns.
        </p>
        <p>
          Having credits does not necessarily mean that all credits can be deployed immediately.
          Campaign distribution may depend on available relevant founders, network capacity,
          campaign eligibility, and other operational factors.
        </p>

        <h2>No Guaranteed Results</h2>
        <p>Credits do not guarantee posts, impressions, views, clicks, likes, reposts, replies, signups, customers, sales, investment, rankings, media coverage, or commercial success.</p>

        <h2>Acceptable Use</h2>
        <p>You must not:</p>
        <ul>
          <li>create or operate fake accounts, duplicate accounts, or bots used to farm credits;</li>
          <li>impersonate any person, company, or X account;</li>
          <li>engage in duplicate redemptions or manipulation of credits;</li>
          <li>exploit bugs or attempt to bypass verification;</li>
          <li>coordinate artificial metrics or violate X rules;</li>
          <li>access the Service without authorization or distribute malware;</li>
          <li>
            post or promote illegal content, or engage in fraud, harassment, deception, or any
            other unlawful activity.
          </li>
        </ul>

        <h2>Suspension and Termination</h2>
        <p>
          Bromote may suspend or terminate accounts for fraud, abuse, manipulation, spam,
          security concerns, repeated violations, exploitation of credit mechanics, or legal
          requirements. Credits obtained improperly may be reversed.
        </p>

        <h2>User Content</h2>
        <p>
          You retain ownership of the content you submit. By submitting campaign material and
          other content to Bromote, you grant Bromote a limited, non-exclusive license to
          display, format, process, and reproduce it where necessary to operate the Service.
          Bromote does not claim ownership of your content.
        </p>

        <h2>Bromote Intellectual Property</h2>
        <p>
          The Bromote name, logo, software, user interface, branding, graphics, and platform
          functionality are protected intellectual property of Bromote. Nothing in these Terms
          transfers any ownership of Bromote intellectual property to you.
        </p>

        <h2>Third-Party Services and Links</h2>
        <p>
          Bromote may link to X, Product Hunt, user websites, launch platforms, user products,
          and other external services. Bromote is not responsible for those external services,
          which are governed by their own terms and policies.
        </p>

        <h2>Privacy</h2>
        <p>
          How Bromote collects and uses information is described in the{" "}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>

        <h2>Availability</h2>
        <p>
          The Service may experience downtime caused by maintenance, bugs, infrastructure
          issues, the X API, third parties, security incidents, or other external causes.
          Bromote does not guarantee uptime.
        </p>

        <h2>Beta and Early-Stage Features</h2>
        <p>
          Bromote is an evolving early-stage product. Features, rewards, and campaign mechanics
          may change, pause, or be removed as the network develops.
        </p>

        <h2>Disclaimer</h2>
        <p>
          To the extent legally permitted, the Service is provided &ldquo;as is&rdquo; and
          &ldquo;as available&rdquo;. Bromote does not guarantee availability, reach, campaign
          performance, business results, third-party services, or any future value of credits.
        </p>

        <h2>Limitation of Liability</h2>
        <p>
          To the extent permitted by law, Bromote is not liable for indirect or consequential
          losses, including loss of revenue, profit, customers, data, business opportunity,
          reputation, or expected distribution. Nothing in these Terms excludes liability where
          the law does not allow exclusion.
        </p>

        <h2>Indemnification</h2>
        <p>
          To the extent permitted by applicable law, you are responsible for claims or losses
          resulting from your unlawful use of Bromote, content you submit, infringement of
          third-party rights, fraud, or material violation of these Terms.
        </p>

        <h2>Account and Data Deletion</h2>
        <p>
          You can request deletion of your Bromote account as described on the{" "}
          <Link to="/delete-account">Delete Account</Link> page. Certain information may need
          to remain where reasonably necessary for fraud prevention, legal obligations,
          security, dispute resolution, or duplicate redemption prevention.
        </p>

        <h2>Changes to Terms</h2>
        <p>
          These Terms may evolve as Bromote develops. When they change, the Last Updated date
          above will change. Continued use of the Service after changes take effect constitutes
          acceptance of the updated Terms.
        </p>

        <h2>Governing Law</h2>
        <p>
          These Terms are governed by the laws of [JURISDICTION TO BE ADDED], without regard to
          conflict-of-law principles.
        </p>

        <h2>Severability</h2>
        <p>
          If any provision of these Terms is found unenforceable, the remaining provisions
          continue in full force, and the unenforceable provision is limited to the minimum
          extent necessary.
        </p>

        <h2>Entire Agreement</h2>
        <p>
          These Terms, together with the <Link to="/privacy">Privacy Policy</Link> and the
          incorporated <Link to="/rules">Rules</Link>, constitute the entire agreement between
          you and Bromote regarding the Service.
        </p>

        <h2>Contact</h2>
        <p>For questions regarding these Terms: [CONTACT DETAILS TO BE ADDED]</p>
      </article>
    </PageShell>
  );
}
