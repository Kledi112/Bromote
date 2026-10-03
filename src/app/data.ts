/** Bromote product-app mock data layer.
 *  Everything here is data-driven: rows, modal, stats, leaderboard all
 *  consume these types. Swap these loaders for real API calls later. */

export type Campaign = {
  id: string;
  rank?: number;
  product: string;
  handle: string;
  category: Category;
  tagline: string;
  rewardPer1k: number;
  allocated: number;
  remaining: number;
  views: number;
  viewsToday: number;
  bromoters: number;
  topEarners: { handle: string; avatarHue: number; earned: number }[];
  topEarnerBest: number;
  logoHue: number;
  logoGlyph: string;
  blurb: string;
  xPreview: { author: string; handle: string; time: string; body: string; likes: string; reposts: string };
  endsIn?: string;
  createdAt: string;
  status: "LIVE" | "PAUSED" | "DEPLETED" | "ENDED";
};

export type Category =
  | "SaaS"
  | "AI"
  | "Developer Tools"
  | "Marketing"
  | "Design"
  | "Productivity"
  | "Finance"
  | "Growth";

export const CATEGORIES: ("All" | Category)[] = [
  "All",
  "SaaS",
  "AI",
  "Developer Tools",
  "Marketing",
  "Design",
  "Productivity",
  "Finance",
  "Growth",
];

export const SORTS = [
  "Recommended",
  "Highest reward",
  "Most credits available",
  "Newest",
  "Ending soon",
  "Most viewed",
] as const;
export type SortKey = (typeof SORTS)[number];

export const MOCK_USER = {
  displayName: "Kledi",
  handle: "@kledi",
  avatarHue: 222,
  available: 10240,
  locked: 5000,
  earnedMonth: 2840,
  earnedTotal: 18420,
  viewsGenerated: 412800,
  campaignsPromoted: 6,
  campaignsCreated: 2,
  memberSince: "Aug 2026",
};

export const TOP_BROMOTERS = [
  { handle: "@buildwithsam", earned: 1820, hue: 210 },
  { handle: "@mariacodes", earned: 1240, hue: 330 },
  { handle: "@foundermax", earned: 980, hue: 160 },
  { handle: "@pixelnina", earned: 720, hue: 20 },
];

export const CAMPAIGNS: Campaign[] = [
  {
    id: "loopsend",
    product: "Loopsend",
    handle: "@loopsendhq",
    category: "Marketing",
    tagline: "Turn X engagement into your next customers.",
    rewardPer1k: 30,
    allocated: 5000,
    remaining: 4280,
    views: 142340,
    viewsToday: 18420,
    bromoters: 68,
    topEarners: [
      { handle: "@buildwithsam", avatarHue: 210, earned: 1446 },
      { handle: "@mariacodes", avatarHue: 330, earned: 954 },
      { handle: "@foundermax", avatarHue: 160, earned: 546 },
    ],
    topEarnerBest: 1820,
    logoHue: 222,
    logoGlyph: "↔",
    blurb:
      "Loopsend turns replies, quotes and mentions into a pipeline. Founders put credits behind it because every bromoter reply compounds.",
    xPreview: {
      author: "Loopsend",
      handle: "@loopsendhq",
      time: "2h",
      body: "We turned 400+ X replies into 31 demos last week. No ads. Just showing up where founders already talk. Here's the exact loop we run every morning ↓",
      likes: "1,204",
      reposts: "312",
    },
    createdAt: "Sep 28",
    status: "LIVE",
  },
  {
    id: "notenest",
    product: "NoteNest",
    handle: "@notenesthq",
    category: "Productivity",
    tagline: "A beautiful home for your notes, ideas, and AI.",
    rewardPer1k: 25,
    allocated: 4000,
    remaining: 3150,
    views: 96400,
    viewsToday: 9200,
    bromoters: 51,
    topEarners: [
      { handle: "@mariacodes", avatarHue: 330, earned: 1200 },
      { handle: "@pixelnina", avatarHue: 20, earned: 640 },
      { handle: "@buildwithsam", avatarHue: 210, earned: 480 },
    ],
    topEarnerBest: 1200,
    logoHue: 18,
    logoGlyph: "⬒",
    blurb:
      "NoteNest is where scattered founder notes become a second brain with AI search. Short, visual, easy to demo in one post.",
    xPreview: {
      author: "NoteNest",
      handle: "@notenesthq",
      time: "5h",
      body: "My notes app finally thinks the way I do. Dump everything in — meeting scraps, voice notes, screenshots — and ask it anything. 2 min tour:",
      likes: "842",
      reposts: "190",
    },
    endsIn: "6d",
    createdAt: "Sep 26",
    status: "LIVE",
  },
  {
    id: "pixelmint",
    product: "PixelMint",
    handle: "@pixelminthq",
    category: "Design",
    tagline: "Beautiful graphics, instantly generated for your brand.",
    rewardPer1k: 22,
    allocated: 3000,
    remaining: 2210,
    views: 74100,
    viewsToday: 6100,
    bromoters: 44,
    topEarners: [
      { handle: "@pixelnina", avatarHue: 20, earned: 720 },
      { handle: "@foundermax", avatarHue: 160, earned: 410 },
      { handle: "@mariacodes", avatarHue: 330, earned: 300 },
    ],
    topEarnerBest: 720,
    logoHue: 160,
    logoGlyph: "◈",
    blurb: "PixelMint generates on-brand launch graphics from a URL. Made for founders who ship, not designers.",
    xPreview: {
      author: "PixelMint",
      handle: "@pixelminthq",
      time: "1d",
      body: "Pasted our landing page URL. Got 12 launch-ready graphics in 40 seconds. This one is my favourite:",
      likes: "655",
      reposts: "141",
    },
    createdAt: "Sep 24",
    status: "LIVE",
  },
  {
    id: "taskroot",
    product: "Taskroot",
    handle: "@taskroothq",
    category: "Productivity",
    tagline: "Your tasks, your team, finally in sync.",
    rewardPer1k: 20,
    allocated: 2800,
    remaining: 1980,
    views: 61800,
    viewsToday: 5400,
    bromoters: 39,
    topEarners: [
      { handle: "@foundermax", avatarHue: 160, earned: 560 },
      { handle: "@buildwithsam", avatarHue: 210, earned: 380 },
      { handle: "@pixelnina", avatarHue: 20, earned: 210 },
    ],
    topEarnerBest: 560,
    logoHue: 265,
    logoGlyph: "✳",
    blurb: "Taskroot is the task layer for tiny teams — fast, keyboard-first, zero ceremony.",
    xPreview: {
      author: "Taskroot",
      handle: "@taskroothq",
      time: "1d",
      body: "We replaced 3 tools with one 40kb task app. Standup, sprint, ship. Here's what a week looks like inside Taskroot:",
      likes: "402",
      reposts: "98",
    },
    createdAt: "Sep 22",
    status: "LIVE",
  },
  {
    id: "draftlane",
    product: "Draftlane",
    handle: "@draftlanehq",
    category: "Marketing",
    tagline: "Turn rough tasks into polished content, faster.",
    rewardPer1k: 18,
    allocated: 2400,
    remaining: 1740,
    views: 48300,
    viewsToday: 3900,
    bromoters: 33,
    topEarners: [
      { handle: "@mariacodes", avatarHue: 330, earned: 410 },
      { handle: "@foundermax", avatarHue: 160, earned: 290 },
      { handle: "@buildwithsam", avatarHue: 210, earned: 180 },
    ],
    topEarnerBest: 410,
    logoHue: 195,
    logoGlyph: "☰",
    blurb: "Draftlane drafts threads, changelogs and launches from bullet points in your voice.",
    xPreview: {
      author: "Draftlane",
      handle: "@draftlanehq",
      time: "2d",
      body: "Bullet points in → launch thread out. It kept my voice better than I keep my voice. 5 examples from this week:",
      likes: "388",
      reposts: "87",
    },
    endsIn: "3d",
    createdAt: "Sep 20",
    status: "LIVE",
  },
  {
    id: "buildjar",
    product: "Buildjar",
    handle: "@buildjarhq",
    category: "Developer Tools",
    tagline: "Ship faster with ready-to-use components.",
    rewardPer1k: 24,
    allocated: 2200,
    remaining: 1520,
    views: 41900,
    viewsToday: 3100,
    bromoters: 28,
    topEarners: [
      { handle: "@buildwithsam", avatarHue: 210, earned: 390 },
      { handle: "@mariacodes", avatarHue: 330, earned: 240 },
      { handle: "@foundermax", avatarHue: 160, earned: 150 },
    ],
    topEarnerBest: 390,
    logoHue: 38,
    logoGlyph: "▤",
    blurb: "Copy-paste components with auth, billing and X login baked in. Built for weekend ships.",
    xPreview: {
      author: "Buildjar",
      handle: "@buildjarhq",
      time: "3d",
      body: "Shipped auth + billing + X login in one afternoon using Buildjar blocks. Stack + demo inside:",
      likes: "301",
      reposts: "74",
    },
    createdAt: "Sep 18",
    status: "LIVE",
  },
  {
    id: "flowpilot",
    product: "Flowpilot",
    handle: "@flowpilothq",
    category: "AI",
    tagline: "Automate your busywork with AI agents.",
    rewardPer1k: 28,
    allocated: 2600,
    remaining: 1240,
    views: 58700,
    viewsToday: 7200,
    bromoters: 47,
    topEarners: [
      { handle: "@foundermax", avatarHue: 160, earned: 610 },
      { handle: "@pixelnina", avatarHue: 20, earned: 320 },
      { handle: "@mariacodes", avatarHue: 330, earned: 280 },
    ],
    topEarnerBest: 610,
    logoHue: 175,
    logoGlyph: "〜",
    blurb: "Flowpilot agents clear your inbox, triage mentions and draft follow-ups while you build.",
    xPreview: {
      author: "Flowpilot",
      handle: "@flowpilothq",
      time: "4d",
      body: "My AI agent cleared 212 emails, booked 6 calls and drafted every follow-up before 9am. Workflow breakdown:",
      likes: "977",
      reposts: "233",
    },
    endsIn: "2d",
    createdAt: "Sep 15",
    status: "LIVE",
  },
  {
    id: "signalpad",
    product: "SignalPad",
    handle: "@signalpadhq",
    category: "SaaS",
    tagline: "Customer insights without the complexity.",
    rewardPer1k: 16,
    allocated: 1500,
    remaining: 640,
    views: 28400,
    viewsToday: 1800,
    bromoters: 21,
    topEarners: [
      { handle: "@pixelnina", avatarHue: 20, earned: 210 },
      { handle: "@buildwithsam", avatarHue: 210, earned: 140 },
      { handle: "@mariacodes", avatarHue: 330, earned: 90 },
    ],
    topEarnerBest: 210,
    logoHue: 250,
    logoGlyph: "▅",
    blurb: "SignalPad turns support threads into a live insight feed your whole team actually reads.",
    xPreview: {
      author: "SignalPad",
      handle: "@signalpadhq",
      time: "5d",
      body: "Every support reply now becomes product signal. Our whole roadmap meeting is just this feed:",
      likes: "188",
      reposts: "41",
    },
    createdAt: "Sep 12",
    status: "LIVE",
  },
  {
    id: "waitlisty",
    product: "Waitlisty",
    handle: "@waitlistyhq",
    category: "Growth",
    tagline: "Turn interest into a waitlist that converts.",
    rewardPer1k: 15,
    allocated: 900,
    remaining: 0,
    views: 41200,
    viewsToday: 900,
    bromoters: 36,
    topEarners: [
      { handle: "@foundermax", avatarHue: 160, earned: 330 },
      { handle: "@pixelnina", avatarHue: 20, earned: 180 },
      { handle: "@buildwithsam", avatarHue: 210, earned: 120 },
    ],
    topEarnerBest: 330,
    logoHue: 150,
    logoGlyph: "⬣",
    blurb: "Referral waitlists with viral loops baked in — built for pre-launch founders.",
    xPreview: {
      author: "Waitlisty",
      handle: "@waitlistyhq",
      time: "6d",
      body: "0 → 4,200 waitlist signups in 9 days. One link, one loop, zero ad spend. The exact setup:",
      likes: "512",
      reposts: "129",
    },
    createdAt: "Sep 08",
    status: "DEPLETED",
  },
];

/* ---------- formatting helpers ---------- */

export function fmtInt(n: number): string {
  return n.toLocaleString("en-US");
}

export function fmtCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${n}`;
}

/** Credits earned for a view count at a given rate (credits per 1k views). */
export function earningsForViews(views: number, ratePer1k: number): number {
  return Math.floor((views / 1000) * ratePer1k);
}

/** Max rewarded views a pool can support at a rate. */
export function maxRewardedViews(pool: number, ratePer1k: number): number {
  if (ratePer1k <= 0) return 0;
  return Math.floor((pool / ratePer1k) * 1000);
}

export function sortCampaigns(list: Campaign[], sort: SortKey): Campaign[] {
  const arr = [...list];
  switch (sort) {
    case "Highest reward":
      return arr.sort((a, b) => b.rewardPer1k - a.rewardPer1k);
    case "Most credits available":
      return arr.sort((a, b) => b.remaining - a.remaining);
    case "Most viewed":
      return arr.sort((a, b) => b.views - a.views);
    case "Newest":
      return arr.reverse();
    case "Ending soon":
      return arr.sort((a, b) => (a.endsIn ? 0 : 1) - (b.endsIn ? 0 : 1));
    case "Recommended":
    default:
      return arr.sort(
        (a, b) =>
          b.rewardPer1k * 0.5 + b.remaining / 1000 + b.views / 50000 - (a.rewardPer1k * 0.5 + a.remaining / 1000 + a.views / 50000)
      );
  }
}

export const DISCOVER_STATS = [
  { value: 24, label: "Live promotions" },
  { value: 12480, label: "Credits available" },
  { value: 1240, label: "Bromoters" },
];
