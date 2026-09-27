import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parsePostUrl,
  validatePostContent,
  isPostFresh,
  findGenesisPost,
  avgImpressions,
  rewardForAvgViews,
  validateContact,
  poolIsOpen,
} from "./validation.js";

describe("parsePostUrl", () => {
  it("accepts x.com status URLs", () => {
    assert.equal(parsePostUrl("https://x.com/someuser/status/123456789").tweetId, "123456789");
  });
  it("accepts twitter.com + query params + trailing slash", () => {
    assert.equal(parsePostUrl("https://twitter.com/a/status/987654321/?s=20").tweetId, "987654321");
  });
  it("rejects non-X hosts", () => {
    assert.throws(() => parsePostUrl("https://example.com/a/status/123456789"), /x\.com/);
  });
  it("rejects URLs without a post id", () => {
    assert.throws(() => parsePostUrl("https://x.com/home"), /post ID/);
  });
  it("rejects empty input", () => {
    assert.throws(() => parsePostUrl(""), /Paste/);
  });
});

describe("validatePostContent", () => {
  it("accepts posts with a bromote.app link", () => {
    const r = validatePostContent("Excited to join early - founder distribution ftw https://bromote.app/", "Bromote");
    assert.equal(r.ok, true);
  });
  it("accepts case-insensitive links without scheme", () => {
    assert.equal(validatePostContent("Trying this out BROMOTE.APP for launch", "Bromote").ok, true);
  });
  it("accepts t.co-shortened links via expanded entities", () => {
    const r = validatePostContent(
      "Trying this out https://t.co/abc123",
      "Bromote",
      [{ expanded_url: "https://bromote.app/", display_url: "bromote.app", url: "https://t.co/abc123" }]
    );
    assert.equal(r.ok, true);
  });
  it("rejects @tag-only posts with no link", () => {
    const r = validatePostContent("Just joined @bromote 🚀", "Bromote");
    assert.equal(r.ok, false);
    assert.match(r.reasons.join(" "), /bromote\.app/);
  });
  it("rejects posts with no Bromote link", () => {
    const r = validatePostContent("Hello world, launching my startup today!", "Bromote");
    assert.equal(r.ok, false);
    assert.match(r.reasons.join(" "), /bromote\.app/);
  });
  it("accepts every URL form: bare, www, https", () => {
    for (const link of [
      "bromote.app",
      "www.bromote.app",
      "https://bromote.app",
      "https://bromote.app/",
      "http://bromote.app/join?ref=x",
      "https://www.bromote.app/",
    ]) {
      assert.equal(
        validatePostContent(`Check this out ${link} cool project here`, "Bromote").ok,
        true,
        `rejected: ${link}`
      );
    }
  });
  it("rejects lookalike domains", () => {
    for (const bad of ["fakebromote.app", "bromote.app.evil.com", "bromoteapp.com"]) {
      assert.equal(
        validatePostContent(`Check this out ${bad} cool project here`, "Bromote").ok,
        false,
        `accepted spoof: ${bad}`
      );
    }
  });
});

describe("isPostFresh", () => {
  it("accepts posts created after genesis start", () => {
    assert.equal(
      isPostFresh("2026-09-26T12:00:00.000Z", "2026-09-26T11:00:00.000Z"),
      true
    );
  });
  it("rejects old posts", () => {
    assert.equal(
      isPostFresh("2026-01-01T00:00:00.000Z", "2026-09-26T11:00:00.000Z"),
      false
    );
  });
  it("allows small clock skew (5 min)", () => {
    assert.equal(
      isPostFresh("2026-09-26T10:58:00.000Z", "2026-09-26T11:00:00.000Z"),
      true
    );
  });
  it("rejects missing start", () => {
    assert.equal(isPostFresh("2026-09-26T12:00:00.000Z", null), false);
  });
});

describe("findGenesisPost (auto-verify)", () => {
  const start = "2026-09-26T11:00:00.000Z";
  const fresh = "2026-09-26T12:00:00.000Z";
  const old = "2026-01-01T00:00:00.000Z";
  it("picks the newest fresh post with a bromote.app link", () => {
    const { tweet } = findGenesisPost(
      [
        { id: "1", text: "hello world", createdAt: fresh },
        { id: "2", text: "Joined today! https://bromote.app/", createdAt: fresh },
        { id: "3", text: "https://bromote.app/ is great", createdAt: old },
      ],
      { genesisStartedAtIso: start }
    );
    assert.equal(tweet.id, "2");
  });
  it("ignores old posts even with a link", () => {
    const { tweet } = findGenesisPost(
      [{ id: "9", text: "https://bromote.app/ forever", createdAt: old }],
      { genesisStartedAtIso: start }
    );
    assert.equal(tweet, null);
  });
  it("rejects @tag-only posts without a link", () => {
    const { tweet } = findGenesisPost(
      [{ id: "7", text: "Just joined @Bromote 🚀", createdAt: fresh }],
      { genesisStartedAtIso: start }
    );
    assert.equal(tweet, null);
  });
  it("returns null when nothing matches", () => {
    assert.equal(findGenesisPost([], { genesisStartedAtIso: start }).tweet, null);
    assert.equal(findGenesisPost(null, { genesisStartedAtIso: start }).tweet, null);
  });
});

describe("avgImpressions + rewardForAvgViews (tiered rewards)", () => {
  const tiers = [
    { max: 500, reward: 50 },
    { max: 1000, reward: 100 },
    { max: 2000, reward: 200 },
    { max: Infinity, reward: 250 },
  ];
  it("averages impression counts, ignoring tweets without metrics", () => {
    assert.equal(
      avgImpressions([
        { publicMetrics: { impression_count: 100 } },
        { publicMetrics: { impression_count: 300 } },
        { publicMetrics: null },
        {},
      ]),
      200
    );
  });
  it("returns 0 for new/quiet accounts", () => {
    assert.equal(avgImpressions([]), 0);
    assert.equal(avgImpressions(null), 0);
  });
  it("maps brackets incl. boundaries", () => {
    assert.equal(rewardForAvgViews(0, tiers), 50);
    assert.equal(rewardForAvgViews(500, tiers), 50);
    assert.equal(rewardForAvgViews(501, tiers), 100);
    assert.equal(rewardForAvgViews(1000, tiers), 100);
    assert.equal(rewardForAvgViews(1500, tiers), 200);
    assert.equal(rewardForAvgViews(2001, tiers), 250);
    assert.equal(rewardForAvgViews(100000, tiers), 250);
  });
});

describe("validateContact (final step opt-in)", () => {
  const good = { firstName: "Ada", lastName: "Lovelace", email: "Ada@Example.com", consent: true };
  it("accepts valid input and normalizes", () => {
    const r = validateContact(good);
    assert.equal(r.ok, true);
    assert.deepEqual(r.clean, { first: "Ada", last: "Lovelace", mail: "ada@example.com" });
  });
  it("rejects missing names and bad email", () => {
    assert.equal(validateContact({ ...good, firstName: " " }).code, "BAD_FIRST_NAME");
    assert.equal(validateContact({ ...good, lastName: "" }).code, "BAD_LAST_NAME");
    assert.equal(validateContact({ ...good, email: "not-an-email" }).code, "BAD_EMAIL");
  });
  it("rejects missing consent (explicit opt-in required)", () => {
    assert.equal(validateContact({ ...good, consent: false }).code, "CONSENT_REQUIRED");
    assert.equal(validateContact({ ...good, consent: undefined }).code, "CONSENT_REQUIRED");
  });
});

describe("poolIsOpen", () => {
  const base = { total_credits: 5000, remaining_credits: 1000, status: "active", ends_at: "2099-01-01T00:00:00.000Z" };
  it("open when funded", () => {
    assert.equal(poolIsOpen(base, 250).open, true);
  });
  it("closed when depleted", () => {
    assert.equal(poolIsOpen({ ...base, remaining_credits: 0 }, 250).open, false);
  });
  it("closed when remaining < reward (race loser)", () => {
    assert.equal(poolIsOpen({ ...base, remaining_credits: 100 }, 250).open, false);
  });
  it("closed when window expired (server-enforced)", () => {
    assert.equal(
      poolIsOpen({ ...base, ends_at: "2000-01-01T00:00:00.000Z" }, 250).open,
      false
    );
  });
});

describe("genesis template pool", () => {
  it("every built-in template passes the content check", async () => {
    // Scrub explicit overrides so the built-in pool is what gets evaluated
    // (empty strings: dotenv will not override already-set values on import).
    process.env.GENESIS_POST_TEMPLATES = "";
    process.env.GENESIS_POST_TEMPLATE = "";
    const { config } = await import("./config.js");
    assert.ok(config.genesisTemplates.length >= 10, "pool should hold the full set");
    for (const t of config.genesisTemplates) {
      const check = validatePostContent(t, config.bromoteUsername);
      assert.equal(check.ok, true, `template rejected: ${t.slice(0, 60)}`);
    }
  });
  it("seeded pick is stable per user and varies across users", async () => {
    const { genesisPostText } = await import("./xapi.js");
    const { config } = await import("./config.js");
    assert.equal(genesisPostText(7), genesisPostText(7));
    assert.equal(genesisPostText("abc"), genesisPostText("abc"));
    const seen = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => genesisPostText(i)));
    assert.ok(seen.size > 1, "pool should vary across users");
    assert.ok(config.genesisTemplates.includes(genesisPostText(3)));
  });
});
