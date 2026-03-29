import { useState, useRef, useEffect, useCallback } from "react";

/* ─── persona ─── */
const USER = { name: "Jake Dunlap", initials: "JD", title: "CEO — Skaled Consulting", timezone: "America/Chicago", lastRun: "Mar 24, 2026 · 6:12 PM", sourcesScanned: 5 };

const TABS = ["Urgent / Today", "Active Tasks", "Waiting On Others", "Key Dates"];

/* ─── source badge helper ─── */
const src = (tool, detail) => {
  const m = {
    gmail: { bg: "#FCE4E4", color: "#C5221F", icon: "✉" },
    calendar: { bg: "#E6F1FB", color: "#185FA5", icon: "📅" },
    slack: { bg: "#EEEDFE", color: "#534AB7", icon: "💬" },
    meeting: { bg: "#E1F5EE", color: "#0F6E56", icon: "🎙" },
    crm: { bg: "#FAEEDA", color: "#854F0B", icon: "📊" },
    tracker: { bg: "#F0F0EE", color: "#666", icon: "📋" },
  };
  return { tool, detail, ...(m[tool] || m.tracker) };
};

/* ─── signal helper ─── */
const sig = (label, type) => {
  const m = { risk: { bg: "#FCEBEB", color: "#A32D2D" }, action: { bg: "#E6F1FB", color: "#185FA5" }, waiting: { bg: "#FAEEDA", color: "#854F0B" }, done: { bg: "#E1F5EE", color: "#0F6E56" }, deadline: { bg: "#EEEDFE", color: "#534AB7" }, info: { bg: "#F0F0EE", color: "#666" } };
  return { label, ...(m[type] || m.info) };
};

/* ─── priority ─── */
const PriorityDot = ({ level }) => {
  const c = { critical: "#D93025", high: "#E8710A", medium: "#F5C518", low: "#34A853" };
  return <span style={{ width: 8, height: 8, borderRadius: "50%", background: c[level] || c.medium, display: "inline-block", marginRight: 6 }} />;
};

/* ─── source tag ─── */
const SourceTag = ({ source }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: source.bg, color: source.color }}>
    <span style={{ fontSize: 12 }}>{source.icon}</span> {source.tool.charAt(0).toUpperCase() + source.tool.slice(1)} — {source.detail}
  </span>
);

/* ─── workstream badge ─── */
const WsBadge = ({ ws }) => {
  const m = { "Client Deals": { bg: "#E6F1FB", color: "#185FA5" }, "Content & Marketing": { bg: "#EEEDFE", color: "#534AB7" }, "Product / Skaled AI": { bg: "#E1F5EE", color: "#0F6E56" }, "Team & Ops": { bg: "#FAEEDA", color: "#854F0B" }, "Partnerships": { bg: "#FFF0E6", color: "#9C4D1A" } };
  const s = m[ws] || { bg: "#F0F0EE", color: "#666" };
  return <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: s.bg, color: s.color }}>{ws}</span>;
};

/* ─── data: urgent / today ─── */
const URGENT = [
  { id: 1, title: "Respond to Grizzlies follow-up — Daniel Klimpel", workstream: "Client Deals", priority: "critical", source: src("gmail", "From Daniel K., Mar 24"), signals: [sig("Waiting 2 days for your reply", "risk"), sig("VP wants AI demo this week", "action")], detail: "Daniel emailed Monday asking to schedule the AI cockpit demo for his VP (Tara Voss). He mentioned their VP has a board readout April 2 and wants to see something concrete before then. **Action:** Reply today to confirm Thursday demo slot. Prep the Grizzlies cockpit with live data.\n\n**Context from call transcript:** Daniel's VP wants an LLM that lets her 'just ask questions about our data.' The cockpit demo directly addresses this.", actions: "Reply to Daniel confirming Thursday 2pm CT demo · Prep Grizzlies cockpit with attribution data · Send calendar invite including Andre" },
  { id: 2, title: "Prep for Dataflow RevOps call — 3:00 PM today", workstream: "Client Deals", priority: "critical", source: src("calendar", "Today 3:00 PM CT"), signals: [sig("$85K deal — proposal stage", "action"), sig("CFO joining for first time", "risk")], detail: "Quarterly business review with Morgan Blake (VP RevOps) at Dataflow. **New:** CFO Sarah Kim is joining — first time she's in a meeting. This signals they're getting serious about budget approval.\n\n**Prep needed:**\n1. Pull the RevOps cockpit demo with Dataflow-specific data\n2. Have ROI model ready (they're at $45M ARR, 23% revenue leakage)\n3. Prepare CFO-specific talking points: payback period, implementation timeline\n\n[Source: Calendar event updated yesterday — Sarah Kim added as attendee]", actions: "Review RevOps cockpit demo · Print ROI one-pager for CFO · Pull Dataflow's current revenue leakage data from HubSpot" },
  { id: 3, title: "HubSpot demo recording — edit and publish by EOD", workstream: "Content & Marketing", priority: "high", source: src("meeting", "Recording from Mar 21 webinar"), signals: [sig("437 registrants, 212 attended", "info"), sig("3 demo requests in Q&A", "action")], detail: "The HubSpot SE cockpit webinar recorded Friday needs editing and publishing. Granola captured the full transcript and key moments. **212 live attendees** with strong engagement — 3 companies requested private demos in Q&A chat.\n\n**Companies requesting demos:** TechVantage MSP, Meridian Cloud, CloudBridge IT\n\n**Edit notes from Granola:**\n• Cut the first 4 min (waiting room)\n• Clip the 'auto-generated demo path' section (12:30–18:45) as a standalone\n• Add CTA overlay at end", actions: "Send recording to editor with timestamps · Create 3 follow-up emails to demo requestors · Post standalone clip to LinkedIn" },
  { id: 4, title: "Review Andre's pipeline — weekly 1:1 at 4:30 PM", workstream: "Team & Ops", priority: "high", source: src("calendar", "Today 4:30 PM CT"), signals: [sig("Andre has 3 deals slipping", "risk"), sig("Needs coaching on multi-threading", "action")], detail: "Weekly 1:1 with Andre Luck. His pipeline review shows 3 deals that have pushed close dates. Pattern: single-threaded relationships in all three.\n\n**Deals to review:**\n• NexGen Solutions — $62K, was 3/21, now 4/15 (only talking to Dir of Ops)\n• Brightpath — $44K, no activity 14 days (champion on PTO)\n• Relay Digital — $38K, lost to competitor last week (post-mortem needed)\n\n**Coaching focus:** Multi-threading strategy. Show him the data: deals with 3+ contacts close at 38% vs 14% single-threaded.", actions: "Pull Andre's pipeline report from HubSpot · Prep multi-threading framework doc · Review Relay Digital loss notes" },
  { id: 5, title: "Send revised SOW to Pinnacle Cloud", workstream: "Client Deals", priority: "high", source: src("gmail", "Thread with Diana Morales, Mar 22"), signals: [sig("$144K deal — POC complete", "action"), sig("SOW feedback received Saturday", "waiting")], detail: "Diana sent SOW markup Saturday with 4 requested changes:\n1. Payment terms: Net 30 → Net 45 ✅ (standard, approve)\n2. Implementation timeline: 60 days → 90 days ⚠️ (need to discuss)\n3. Added penalty clause for missed SLAs ❌ (legal review needed)\n4. Removed auto-renewal ⚠️ (push back, offer 2-year lock)\n\n**Action:** Get legal review on #3, send revised SOW with #1 approved and counterproposals on #2 and #4.", actions: "Forward SLA clause to legal for review · Draft revised SOW with approved changes · Email Diana with timeline for final version" },
  { id: 6, title: "Slack: James flagged website conversion drop", workstream: "Content & Marketing", priority: "high", source: src("slack", "#marketing — James K., Mar 24"), signals: [sig("Demo request form down 34% WoW", "risk"), sig("Possible tracking issue", "info")], detail: "James posted in #marketing that demo request form submissions dropped 34% week-over-week. Could be a real demand issue or a tracking/form bug.\n\n**Possible causes:**\n• GA4 tracking broke after Friday's site deploy (check with dev)\n• Form submission confirmation page changed (check HubSpot)\n• Organic traffic dip from Google algorithm update last week\n• Seasonal — spring break week\n\n**Need to determine if this is real demand loss or measurement error before reacting.**", actions: "Check GA4 event tracking for form submissions · Verify HubSpot form is receiving entries · Compare with previous spring break weeks" },
  { id: 7, title: "Follow up with Memphis Grizzlies — send case study framework", workstream: "Client Deals", priority: "medium", source: src("crm", "HubSpot task due today"), signals: [sig("Daniel mentioned VP wants 'something concrete'", "action"), sig("Board readout April 2", "deadline")], detail: "CRM task from last week: send Daniel the case study framework showing how AI cockpits work for sports marketing teams. This supplements the demo prep in item #1.\n\n**What to include:**\n• Before/after on attribution visibility (their 55% → target 85%)\n• Time savings calculation (VP saves ~20 hrs/week per Daniel's estimate)\n• Sample dashboard screenshots from the Grizzlies cockpit we built\n• Implementation timeline: 2-week pilot with existing data sources", actions: "Compile case study deck with Grizzlies branding · Include attribution before/after · Add ROI calculation slide" },
  { id: 8, title: "Invoice overdue — TechScale Q4 consulting", workstream: "Team & Ops", priority: "medium", source: src("gmail", "From accounting, Mar 23"), signals: [sig("$28K invoice — 15 days overdue", "risk"), sig("No response from AP contact", "waiting")], detail: "Accounting flagged that TechScale's Q4 consulting invoice ($28K) is 15 days past due. Two reminder emails sent to their AP contact (Linda Torres) with no response.\n\n**History:** TechScale has always paid on time before. This is unusual.\n\n**Options:**\n1. Email your main contact (their CRO Marcus Webb) to flag it\n2. Have accounting escalate formally\n3. Call Linda directly\n\nRecommend option 1 — Marcus will get it resolved quickly and it preserves the relationship.", actions: "Email Marcus Webb about the invoice · CC accounting on the thread · Set reminder for 48-hour follow-up" },
];

/* ─── data: active tasks by workstream ─── */
const ACTIVE = [
  { id: 9, title: "Build AI cockpit demo series — 4 vertical versions", workstream: "Product / Skaled AI", priority: "high", source: src("tracker", "Ongoing — started Mar 10"), signals: [sig("SE cockpit ✅", "done"), sig("RevOps cockpit ✅", "done"), sig("Grizzlies cockpit ✅", "done"), sig("Tracker cockpit — in progress", "action")], detail: "Building demo cockpits for different buyer personas to showcase AI-powered executive briefing. Progress:\n\n✅ **SE Cockpit** (HubSpot Solutions Engineer) — Complete, deployed\n✅ **RevOps Cockpit** (VP Revenue Operations) — Complete, deployed\n✅ **Grizzlies Cockpit** (VP Marketing, Memphis Grizzlies) — Complete, needs deploy\n🔄 **Daily Tracker Cockpit** (Executive Task Tracker) — Building now\n\n**Next:** Deploy Grizzlies cockpit, then build a 'Cockpit Gallery' landing page linking all demos.", actions: "Deploy Grizzlies cockpit to Netlify · Finish tracker cockpit · Build gallery landing page" },
  { id: 10, title: "Close Apex Financial — contract in legal review", workstream: "Client Deals", priority: "critical", source: src("crm", "HubSpot deal — Negotiation stage"), signals: [sig("$185K — contract redline round 2", "action"), sig("Legal ETA: Wednesday", "deadline"), sig("CFO still not engaged", "risk")], detail: "Apex Financial is in final contract negotiation. Their legal sent back a second redline. Most changes are acceptable but two clauses need our counsel's review.\n\n**Timeline:** Legal promised response by Wednesday. If we can get clean contract back by Thursday, Robert Chen (CTO) says he can get internal sign-off by 3/28.\n\n**Risk:** CFO hasn't been briefed yet. Robert says 'it'll be fine' but deals this size always need CFO awareness. Push for an intro or at minimum a forwarded exec summary.", actions: "Follow up with legal on redline status · Prepare CFO executive summary · Schedule Thursday call with Robert" },
  { id: 11, title: "Q2 content calendar — finalize by Friday", workstream: "Content & Marketing", priority: "medium", source: src("slack", "#content-team — James K., Mar 20"), signals: [sig("Draft in Google Docs", "info"), sig("Need 12 topics confirmed", "action"), sig("3 guest contributors pending", "waiting")], detail: "Q2 content calendar needs finalization by Friday for design/production to start Monday. James drafted the framework with 12 topic slots. 9 are confirmed, 3 need guest contributor commitments.\n\n**Pending contributors:**\n• Sarah Chen (Acme Corp) — AI in Sales post — responded 'interested', need confirmation\n• Marcus Webb (TechScale) — CRO transformation piece — no response yet\n• Daniel Klimpel (Grizzlies) — Sports marketing AI case study — mentioned interest on call\n\n**Your action:** Send personal outreach to Marcus and Daniel. James can handle Sarah.", actions: "Email Marcus Webb about CRO guest post · Message Daniel about case study contribution · Review James's 9 confirmed topics" },
  { id: 12, title: "Hire senior AE — 3 finalists in pipeline", workstream: "Team & Ops", priority: "high", source: src("gmail", "Recruiter update, Mar 23"), signals: [sig("Final interviews this week", "deadline"), sig("Top candidate has competing offer", "risk"), sig("Backfill needed before Q2", "action")], detail: "Three AE finalists for the senior role:\n\n1. **Rachel Torres** — 6 yrs enterprise SaaS, 142% quota attainment. Has competing offer expiring Friday. **Top choice.**\n2. **Marcus Johnson** — Ex-HubSpot, strong product knowledge, slightly less enterprise experience\n3. **Priya Shah** — Strong closer, but wants base $20K above range\n\n**Decision timeline:** Final interviews Tuesday–Wednesday. Need to extend offer to Rachel by Thursday if she's the pick — her other offer expires Friday.\n\n**Comp:** Approved range is $120K-$140K base + variable. Rachel would need $135K to match.", actions: "Schedule final interview panel for Rachel (Tuesday) · Prep offer terms with HR · Interview Marcus and Priya Wednesday" },
  { id: 13, title: "Skaled AI product roadmap — finalize v2 features", workstream: "Product / Skaled AI", priority: "medium", source: src("meeting", "Strategy session, Mar 19"), signals: [sig("MCP integration spec needed", "action"), sig("3 beta customers waiting", "waiting"), sig("James building connector framework", "info")], detail: "From last week's strategy session, the v2 feature list needs to be locked:\n\n**Confirmed features:**\n• Multi-source scan (Gmail, Calendar, Slack, CRM) ✅\n• Google Doc read/write for persistent tracker ✅\n• Keyword-matched Claude responses ✅\n\n**Under discussion:**\n• MCP server integration for live tool connections\n• Automated daily runs (scheduled triggers)\n• Team-level aggregated views\n• Custom workstream configuration UI\n\n**Beta customers (waiting for v2):** Dataflow ($85K deal), TechScale (existing client), NexGen Solutions (Andre's deal)", actions: "Write MCP integration spec · Prioritize v2 feature list · Email beta customers with timeline update" },
  { id: 14, title: "Prepare Q1 board deck — due April 4", workstream: "Team & Ops", priority: "medium", source: src("calendar", "Board meeting Apr 4"), signals: [sig("10 days until deadline", "deadline"), sig("Revenue section needs Q1 actuals", "action"), sig("Product section — James drafting", "info")], detail: "Q1 board deck sections:\n\n1. **Revenue & Pipeline** — You own this. Need Q1 actuals (closing this week matters), Q2 forecast, pipeline coverage\n2. **Product Update** — James is drafting. AI cockpit demos + tracker system as key innovation\n3. **Team** — Hiring update (AE role), Andre's ramp, org chart\n4. **Market** — Competitive landscape, AI adoption trends in sales\n5. **Q2 Priorities** — Strategic initiatives\n\n**Dependency:** Q1 revenue won't be final until 3/31. Build the deck with current numbers and update last day of quarter.", actions: "Start revenue section with current Q1 numbers · Collect James's product draft · Outline Q2 priorities slide" },
];

/* ─── data: waiting on others ─── */
const WAITING = [
  { id: 15, title: "Legal review — Apex Financial contract redline", who: "Sarah (Legal)", since: "Mar 21", lastFollowUp: "Mar 24 AM", workstream: "Client Deals", priority: "critical", source: src("gmail", "Thread with legal team"), signals: [sig("ETA: Wednesday", "deadline"), sig("2 clauses need review", "action")], detail: "Sent the Apex Financial redline (v2) to legal Friday. Two clauses need review:\n1. Limitation of liability cap — their ask is 2x contract value (our standard is 1x)\n2. Data processing addendum — new GDPR language they added\n\nSarah acknowledged receipt Monday morning. ETA Wednesday.\n\n**If delayed:** This pushes the Robert Chen closing call past 3/28, risking a Q2 slip on a $185K deal.", actions: "Check in with Sarah Wednesday AM if no update · Prepare fallback positions on both clauses · Alert Robert to possible 1-day delay" },
  { id: 16, title: "Recruiter — final interview schedule for AE candidates", who: "Jen (Recruiter)", since: "Mar 23", lastFollowUp: "Mar 24", workstream: "Team & Ops", priority: "high", source: src("gmail", "From Jen, Mar 23"), signals: [sig("Rachel's competing offer expires Friday", "risk"), sig("Need panel scheduled by tomorrow", "deadline")], detail: "Jen is coordinating final interview panels for all 3 AE candidates. Rachel Torres (top choice) needs to go first — her competing offer expires Friday.\n\n**Waiting for:** Confirmed calendar slots from the interview panel (you, Andre, James).\n\n**Your availability already sent.** Waiting on Andre and James to confirm.", actions: "Ping Andre and James to confirm interview slots · Tell Jen to prioritize Rachel for Tuesday" },
  { id: 17, title: "Daniel Klimpel — Grizzlies VP demo scheduling", who: "Daniel (Grizzlies)", since: "Mar 22", lastFollowUp: "Not yet", workstream: "Client Deals", priority: "high", source: src("gmail", "Sent proposal Mar 22"), signals: [sig("VP board readout April 2", "deadline"), sig("Need to demo before then", "action")], detail: "Sent Daniel the demo proposal and preliminary case study framework Saturday. He opened the email (HubSpot tracking) but hasn't responded.\n\n**Context:** His VP Tara Voss has a board readout April 2 and wants to see the AI cockpit before then. Daniel said on the call he'd 'run it up the chain this week.'\n\n**This overlaps with Urgent item #1 — if Daniel responds, both items are resolved.**", actions: "Send follow-up email today (see Urgent #1) · Offer Thursday 2pm demo slot · Include Andre on the thread" },
  { id: 18, title: "Marcus Webb — TechScale invoice + guest post", who: "Marcus (TechScale)", since: "Mar 18", lastFollowUp: "Mar 21", workstream: "Client Deals", priority: "medium", source: src("gmail", "Two open threads"), signals: [sig("$28K invoice overdue", "risk"), sig("Guest post — no response", "waiting")], detail: "Two open items with Marcus Webb at TechScale:\n\n1. **Invoice ($28K):** AP contact Linda Torres isn't responding. Need Marcus to escalate internally. (See Urgent #8)\n2. **Guest post:** Asked him to write a CRO transformation piece for Q2 content calendar. Sent the brief Mar 18, followed up Mar 21. No response.\n\n**Approach:** Combine both into one email. Lead with the guest post (positive), mention the invoice as a secondary item.", actions: "Send combined email — guest post ask + invoice flag · Set 48-hour follow-up reminder" },
  { id: 19, title: "James — Product section of Q1 board deck", who: "James K.", since: "Mar 20", lastFollowUp: "Mar 22", workstream: "Team & Ops", priority: "medium", source: src("slack", "#leadership — Mar 20"), signals: [sig("Draft due Friday", "deadline"), sig("James said '80% done' on Saturday", "info")], detail: "James is writing the product/innovation section of the Q1 board deck. He said Saturday he's '80% done' — covering:\n• AI cockpit demo suite (4 verticals)\n• Daily tracker system architecture\n• MCP integration roadmap\n• Beta customer pipeline\n\n**Need:** His draft by Friday so you can integrate into the master deck over the weekend. Board meeting is April 4.", actions: "Check in with James Wednesday · Review his draft when submitted · Integrate into master deck" },
  { id: 20, title: "Sarah Chen (Acme) — guest post confirmation", who: "Sarah Chen", since: "Mar 19", lastFollowUp: "Mar 22 (James)", workstream: "Content & Marketing", priority: "low", source: src("gmail", "Thread started Mar 19"), signals: [sig("Said 'interested' — needs formal yes", "waiting"), sig("James handling follow-up", "info")], detail: "Sarah Chen at Acme Corp expressed interest in writing an AI-in-Sales guest post for our blog. James followed up with the content brief and timeline. Waiting for formal confirmation.\n\n**James is handling this one.** No action needed from you unless she goes dark.", actions: "No action — James is lead · Check in if no response by Friday" },
];

/* ─── data: key dates ─── */
const DATES = [
  { id: 21, title: "Today — Dataflow QBR (3:00 PM) + Andre 1:1 (4:30 PM)", date: "Mar 25", category: "Meetings", priority: "critical", source: src("calendar", "2 meetings today"), signals: [sig("CFO joining Dataflow call", "risk"), sig("Andre needs pipeline coaching", "action")], detail: "**3:00 PM CT — Dataflow RevOps QBR**\nMorgan Blake (VP RevOps) + Sarah Kim (CFO, first time). $85K deal in proposal stage. Prep RevOps cockpit demo, ROI model, and CFO talking points.\n\n**4:30 PM CT — Andre 1:1**\nWeekly pipeline review. 3 deals slipping, coaching needed on multi-threading. Pull his HubSpot pipeline report.", actions: "Prep RevOps demo for Dataflow · Pull Andre's pipeline data · Review Relay Digital loss for coaching" },
  { id: 22, title: "Thursday — Grizzlies VP demo (targeting 2 PM)", date: "Mar 27", category: "Meetings", priority: "high", source: src("tracker", "Pending confirmation"), signals: [sig("Not yet confirmed by Daniel", "waiting"), sig("Need to send invite today", "action")], detail: "Targeting Thursday 2 PM CT for the Grizzlies AI cockpit demo with Daniel Klimpel and potentially VP Tara Voss. **Not yet confirmed** — depends on Daniel's response (Urgent #1).\n\n**Demo prep:**\n• Grizzlies cockpit deployed and running\n• Attribution data story (55% → 85% target)\n• Single-game revenue optimization walkthrough\n• 'Ask Claude about your data' interactive demo\n• ROI calc: 20 hrs/week saved for VP", actions: "Confirm with Daniel today · Deploy Grizzlies cockpit · Prep demo script with 3 key stories" },
  { id: 23, title: "Friday — Rachel Torres offer deadline", date: "Mar 28", category: "Hiring", priority: "critical", source: src("gmail", "Recruiter — Mar 23"), signals: [sig("Competing offer expires Friday", "risk"), sig("Final interviews Tue–Wed", "deadline")], detail: "Rachel Torres (top AE candidate) has a competing offer expiring Friday. Timeline:\n\n• **Tuesday:** Final interview panel (you + Andre + James)\n• **Wednesday:** Debrief and decision\n• **Thursday:** Extend offer if yes\n• **Friday:** Her deadline\n\n**Risk:** If interviews slip even one day, we lose the window. Jen needs confirmed panel slots by tomorrow.", actions: "Confirm Tuesday interview with Jen · Have comp package pre-approved · Prepare backup plan if Rachel declines" },
  { id: 24, title: "March 28 — Apex Financial contract target close", date: "Mar 28", category: "Deals", priority: "critical", source: src("crm", "HubSpot — close date"), signals: [sig("$185K — legal review in progress", "waiting"), sig("CFO briefing needed", "risk")], detail: "Target close date for Apex Financial ($185K). Dependencies:\n\n1. ✅ Technical evaluation — passed\n2. 🔄 Legal redline v2 — in review (ETA Wednesday)\n3. ❌ CFO awareness — not yet briefed\n4. ⬜ Final signature — pending above\n\n**If legal comes back Wednesday and CFO gets briefed Thursday, Friday close is achievable.** But any delay = Q2 slip.", actions: "Push legal for Wednesday delivery · Send CFO exec summary to Robert for forwarding · Block Friday for closing call" },
  { id: 25, title: "March 31 — Q1 ends / Revenue cutoff", date: "Mar 31", category: "Revenue", priority: "critical", source: src("tracker", "Fiscal calendar"), signals: [sig("$520K gap to quota", "risk"), sig("2 deals must close: Sandra + Apex", "action")], detail: "**Q1 Revenue Status:**\n• Closed: $680K of $1.2M quota (57%)\n• Gap: $520K\n\n**Must close by 3/31:**\n• Sandra Liu (Vertex) — $112K, verbal commit, PO pending\n• Robert Chen (Apex) — $185K, contract in legal\nSubtotal: $297K → Gets you to $977K (81%)\n\n**Stretch:**\n• Tom Reeves (Cascade) — $156K, needs re-engagement\n→ Would get you to $1.133M (94%)\n\n**Reality:** 81% is the likely Q1 outcome unless Tom re-engages fast.", actions: "Lock Sandra's PO this week · Close Apex by Friday · Send Tom the benchmark report + Q1 deadline" },
  { id: 26, title: "April 2 — Grizzlies VP board readout", date: "Apr 2", category: "Client", priority: "high", source: src("meeting", "Daniel mentioned on call"), signals: [sig("VP needs to see demo before this", "deadline"), sig("Drives urgency on Thursday demo", "action")], detail: "Tara Voss (VP Marketing, Grizzlies) has a board readout on April 2. Daniel Klimpel said she wants to present AI-powered tools as a strategic initiative.\n\n**Why this matters:** If the demo goes well Thursday, Tara presents it to the board Wednesday. If the board likes it, this becomes a funded initiative with executive sponsorship — ideal buying conditions.\n\n**Timeline:** Demo Thursday → Tara preps Friday/Monday → Board readout Wednesday April 2.", actions: "Nail the Thursday demo · Prepare a 1-page executive summary Tara can use for the board · Include ROI projections" },
  { id: 27, title: "April 4 — Q1 Board Meeting", date: "Apr 4", category: "Internal", priority: "high", source: src("calendar", "Board meeting"), signals: [sig("Deck due April 2", "deadline"), sig("James drafting product section", "waiting")], detail: "Quarterly board meeting. Deck sections:\n1. Revenue & Pipeline (you) — needs Q1 final numbers\n2. Product & Innovation (James) — 80% drafted\n3. Team & Hiring (you) — AE hire update\n4. Market & Competition (you)\n5. Q2 Strategic Priorities (you + James)\n\n**Deck should be complete by April 2 for pre-read distribution.**", actions: "Start deck sections this week · Integrate James's draft Friday · Final numbers after Q1 close" },
  { id: 28, title: "April 7 — New AE start date (if Rachel accepts)", date: "Apr 7", category: "Hiring", priority: "medium", source: src("gmail", "Recruiter suggested"), signals: [sig("Contingent on Friday offer acceptance", "waiting"), sig("Onboarding plan needed", "action")], detail: "If Rachel Torres accepts the offer Friday, her proposed start date is Monday April 7. Need to have onboarding materials ready:\n\n• Laptop and accounts provisioned\n• CRM access and pipeline assignment\n• First 30/60/90 day plan\n• Andre as onboarding buddy\n• Training on Skaled AI products\n\n**Don't prep this until offer is accepted — but have the checklist ready.**", actions: "Draft 30/60/90 plan template · Coordinate IT provisioning with ops · Assign Andre as onboarding buddy" },
];

/* ─── completed (since last run) ─── */
const COMPLETED = [
  { title: "Sent Sandra Liu PO template and partner agreement", source: "Gmail", date: "Mar 24" },
  { title: "Reviewed and approved James's LinkedIn post draft", source: "Slack", date: "Mar 24" },
  { title: "Completed RevOps cockpit build — passed all tests", source: "Tracker", date: "Mar 24" },
  { title: "Responded to recruiter with AE interview availability", source: "Gmail", date: "Mar 24" },
  { title: "Updated HubSpot pipeline — moved Sandra to Negotiation", source: "CRM", date: "Mar 24" },
  { title: "Published Q1 sales playbook update to team Drive", source: "Google Drive", date: "Mar 23" },
];

/* ─── chat ─── */
const CHAT_RESPONSES = {
  grizzlies: "**Grizzlies Deal Status:**\n\nDaniel Klimpel (Marketing) — your primary contact. His VP Tara Voss is the decision maker.\n\n**Key facts from discovery call:**\n• 75-80% revenue from single-game tickets\n• 55% attribution rate — 45% shows as 'direct' (biggest pain)\n• Tech stack: Salesforce CRM, Marketing Cloud, GA4, Power BI, Adobe, Wrike\n• VP wants to 'just ask questions about our data' — saves 20 hrs/week\n• Web designer vacancy slowing content production\n• Building Azure data lake but no timeline\n\n**Next step:** Confirm Thursday demo with Daniel. VP has board readout April 2 — demo must happen before then.\n\n**Demo script:** Lead with attribution story (55% → 85%), show single-game revenue optimization, then 'ask Claude' interactive moment.",
  daniel: "**Daniel Klimpel — Memphis Grizzlies:**\n\nTitle: Marketing (reports to VP Tara Voss)\nEmail thread: Waiting for reply since Mar 22\nHubSpot: Task due today to send case study framework\n\n**From call transcript (Mar 18):**\n• Manages digital marketing, content, some sponsorship\n• Team of ~8 people, down a web designer\n• Uses Wrike for project management, Adobe for creative\n• Pain: 'If my VP could have an LLM tomorrow to ask questions about data, it would save her 20 hours a week'\n• Interested in AI for attribution, content velocity, and data unification\n\n**Two open items:**\n1. Reply to his email confirming Thursday demo (URGENT)\n2. Send case study framework (CRM task due today)",
  pipeline: "**Your Pipeline — March 25, 2026:**\n\n**Closing this week ($297K):**\n• Sandra Liu (Vertex) — $112K, verbal commit, PO pending\n• Robert Chen (Apex) — $185K, contract in legal review\n\n**Active deals ($717K):**\n• Dataflow (Morgan Blake) — $85K, QBR today, CFO joining\n• Pinnacle Cloud (Diana Morales) — $144K, SOW revision\n• Michelle Park (TechVantage) — $142K, proposal sent, no response\n• NorthPoint (Ahmed Hassan) — $134K, committee forming\n• Meridian (Daniel Okafor) — $220K, early discovery\n\n**At risk ($156K):**\n• Tom Reeves (Cascade) — $156K, stalled 21 days\n\n**Q1 status:** $680K closed / $1.2M quota. Need Sandra + Apex to hit $977K (81%).",
  forecast: "**Q1 Forecast — 6 days remaining:**\n\n• **Closed:** $680K (57% of quota)\n• **Commit:** +$297K (Sandra $112K + Apex $185K) = **$977K (81%)**\n• **Best case:** +$156K (Tom Reeves re-engagement) = **$1.133M (94%)**\n• **Quota:** $1.2M\n\n**What needs to happen:**\n1. Sandra's PO must process this week\n2. Apex legal must return Wednesday, close by Friday\n3. Tom Reeves needs the benchmark report + Q1 pricing urgency\n\n**Q2 pipeline forming:** $585K in early-stage deals (Meridian $220K, Michelle $142K, CloudBridge $96K, Dataflow $85K, Pacific $78K). Coverage: 1.9x — need to build to 3x.",
  hiring: "**AE Hiring Status:**\n\n**3 finalists:**\n1. **Rachel Torres** ⭐ Top choice — 6 yrs enterprise SaaS, 142% attainment, competing offer expires **Friday**\n2. Marcus Johnson — ex-HubSpot, solid product knowledge\n3. Priya Shah — strong closer, wants $20K above range\n\n**Timeline:**\n• Tue: Final interview panel (Rachel first)\n• Wed: Debrief and decision\n• Thu: Extend offer to Rachel\n• Fri: Her competing offer deadline\n• Apr 7: Proposed start date\n\n**Risk:** If Tuesday interview slips, we lose Rachel. Jen needs confirmed slots from Andre and James by tomorrow.\n\n**Comp:** $135K base to match her other offer (within approved range $120K-$140K).",
  andre: "**Andre Luck — Weekly Check-in Prep:**\n\n**Pipeline issues:**\n• NexGen Solutions — $62K, pushed from 3/21 to 4/15, single-threaded\n• Brightpath — $44K, champion on PTO for 14 days, no backup contact\n• Relay Digital — $38K, **lost to competitor** — needs post-mortem\n\n**Pattern:** All three deals are single-threaded. Andre needs coaching on multi-threading.\n\n**Data to share:** Deals with 3+ contacts close at 38% vs 14% single-threaded.\n\n**Coaching plan:**\n1. Review Relay Digital loss — what happened, what to learn\n2. Map stakeholders on NexGen and Brightpath — who else to engage\n3. Practice the 'Can you introduce me to...' framework\n\n**Positive:** Andre's demo skills are strong. Two new prospects last week from his LinkedIn content.",
  james: "**James Kaikis — Open Items:**\n\n1. **Board deck product section** — 80% drafted, due Friday. Check in Wednesday.\n2. **Website conversion drop** — Flagged in #marketing that demo form submissions dropped 34% WoW. Investigating.\n3. **Content calendar** — Drafted Q2 framework with 12 topics, 9 confirmed. Handling Sarah Chen follow-up.\n4. **MCP connector framework** — Building for Skaled AI v2. No timeline shared yet.\n\n**No action needed from you** on #3 and #4. Focus on getting his board deck draft by Friday and triaging the conversion drop.",
  content: "**Content & Marketing Status:**\n\n**This week:**\n• HubSpot webinar recording needs editing + publishing (437 registrants, 212 attended)\n• 3 demo requests from webinar Q&A (TechVantage, Meridian, CloudBridge)\n• LinkedIn clip from webinar (12:30–18:45 segment) — send to editor\n\n**Q2 Content Calendar:**\n• 9 of 12 topics confirmed\n• 3 guest posts pending: Sarah Chen (likely), Marcus Webb (no response), Daniel Klimpel (possible)\n• Due Friday for design to start Monday\n\n**Issue:** Demo request form submissions down 34% WoW. Could be tracking bug (GA4 after Friday deploy) or real demand drop. James investigating.\n\n**Action:** Reach out to Marcus and Daniel for guest posts. Let James handle Sarah and the conversion investigation.",
  board: "**Q1 Board Deck — Status:**\n\n**Due:** April 2 (pre-read) / Presented April 4\n\n**Sections:**\n1. Revenue & Pipeline (You) — ⬜ Not started. Need Q1 final numbers (available 3/31)\n2. Product & Innovation (James) — 🔄 80% drafted\n3. Team & Hiring (You) — ⬜ Can draft now with AE finalist update\n4. Market & Competition (You) — ⬜ Not started\n5. Q2 Priorities (You + James) — ⬜ Not started\n\n**Realistic plan:**\n• This week: Draft sections 3 + 4, outline section 5\n• 3/28–3/31: Finalize revenue with Q1 actuals\n• 4/1: Integrate James's product section\n• 4/2: Final deck for pre-read\n\n**Risk:** If Apex ($185K) and Sandra ($112K) close this week, Q1 numbers look strong. If not, the revenue slide needs a 'bridge to Q2' narrative.",
  dataflow: "**Dataflow Deal — QBR Today:**\n\n**Company:** Dataflow ($45M ARR B2B SaaS)\n**Contact:** Morgan Blake, VP Revenue Operations\n**Deal:** $85K — Proposal stage\n**NEW:** CFO Sarah Kim joining today's call (first time)\n\n**Their pain:**\n• 23% revenue leakage from process gaps\n• 847 data quality issues in CRM\n• Manual territory management\n• No unified revenue waterfall view\n\n**Demo plan:** Show RevOps cockpit with Dataflow-specific data. Focus on revenue gap identification and automated data quality fixes.\n\n**CFO prep:** Lead with ROI — $10.35M identified revenue leakage at their scale. 8-month payback. Implementation in 6 weeks.\n\n**Ask:** Move from proposal to pilot agreement. Suggest 30-day POC with their worst data quality segment.",
  invoice: "**TechScale Invoice ($28K):**\n\n• Q4 consulting invoice, 15 days overdue\n• AP contact Linda Torres — 2 emails sent, no response\n• Unusual — TechScale always pays on time\n\n**Recommendation:** Email Marcus Webb (CRO, your main contact) directly. Combine with the guest post ask — positive reason to reach out, mention invoice as secondary item.\n\n**Draft approach:**\n'Hey Marcus — wanted to follow up on the CRO transformation guest post for our blog [details]. Separately, our accounting team flagged a Q4 invoice that seems stuck in AP. Mind pinging Linda? Probably just got lost in the shuffle.'",
  tracker: "**Daily Tracker System:**\n\nThis is the system you're looking at right now. It scans your connected tools (Gmail, Calendar, Slack, Meeting Notes, CRM), cross-references against your persistent task doc, and produces this prioritized executive briefing.\n\n**Sources scanned this run:**\n• Gmail — 47 new emails since last run\n• Google Calendar — 6 events (2 today, 4 upcoming)\n• Slack — 12 relevant messages across 3 channels\n• Granola — 2 meeting transcripts processed\n• HubSpot — 3 deal stage changes, 2 tasks due\n\n**Key stats:**\n• 8 urgent items surfaced\n• 6 active tasks tracked\n• 6 items waiting on others\n• 8 key dates in the next 2 weeks\n• 6 items completed since last run",
  fallback: "Here's your daily snapshot:\n\n**Urgent today:** Reply to Daniel (Grizzlies demo), prep for Dataflow QBR (3 PM, CFO joining), edit webinar recording, Andre 1:1 (4:30 PM).\n\n**Closing this week:** Sandra Liu $112K (PO pending), Apex $185K (legal review). Combined: $297K → gets Q1 to $977K.\n\n**Biggest risk:** Rachel Torres (top AE candidate) has competing offer expiring Friday. Final interviews must happen Tue–Wed.\n\n**Waiting on:** Legal (Apex contract), Daniel (Grizzlies), James (board deck), recruiter (interview schedule).\n\nWhat do you want to dig into? Try: grizzlies, pipeline, forecast, hiring, andre, james, content, board, dataflow, invoice, or tracker.",
};

/* ─── analytics ─── */
const TASK_SOURCES = [
  { source: "Gmail", count: 14, color: "#C5221F" },
  { source: "Calendar", count: 8, color: "#185FA5" },
  { source: "CRM", count: 6, color: "#854F0B" },
  { source: "Slack", count: 5, color: "#534AB7" },
  { source: "Meeting Notes", count: 4, color: "#0F6E56" },
  { source: "Tracker", count: 3, color: "#666" },
];

const PRIORITY_BREAKDOWN = [
  { level: "Critical", count: 8, color: "#D93025" },
  { level: "High", count: 10, color: "#E8710A" },
  { level: "Medium", count: 7, color: "#F5C518" },
  { level: "Low", count: 3, color: "#34A853" },
];

const WORKSTREAM_LOAD = [
  { ws: "Client Deals", active: 8, waiting: 3, done: 2 },
  { ws: "Content & Marketing", active: 3, waiting: 1, done: 1 },
  { ws: "Product / Skaled AI", active: 2, waiting: 1, done: 1 },
  { ws: "Team & Ops", active: 3, waiting: 1, done: 2 },
  { ws: "Partnerships", active: 1, waiting: 0, done: 0 },
];

const COMPLETION_TREND = [
  { day: "Mon", value: 4 }, { day: "Tue", value: 7 }, { day: "Wed", value: 5 },
  { day: "Thu", value: 8 }, { day: "Fri", value: 6 }, { day: "Sat", value: 2 }, { day: "Sun", value: 1 },
];

/* ─── sparkline ─── */
function MiniLine({ data, maxH = 55, color = "#6C3FE0" }) {
  const mx = Math.max(...data.map(d => d.value));
  const mn = Math.min(...data.map(d => d.value));
  const range = mx - mn || 1;
  const pts = data.map((d, i) => ({ x: (i / (data.length - 1)) * 100, y: maxH - ((d.value - mn) / range) * (maxH - 16) - 8 }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = path + ` L100,${maxH} L0,${maxH} Z`;
  return (
    <svg viewBox={`0 0 100 ${maxH}`} style={{ width: "100%", height: maxH }}>
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".18" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill="url(#tg)" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#fff" stroke={color} strokeWidth="1.5" />)}
    </svg>
  );
}

/* ─── renderText (bold markdown) ─── */
function renderText(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p);
}

/* ─── main component ─── */
export default function TrackerCockpit() {
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [doneIds, setDoneIds] = useState(new Set());
  const [skippedIds, setSkippedIds] = useState(new Set());
  const [editingId, setEditingId] = useState(null);
  const [editedActions, setEditedActions] = useState({});
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState([{ role: "assistant", text: "Good morning, Jake. I've scanned **Gmail (47 new)**, **Calendar (6 events)**, **Slack (12 messages)**, **Granola (2 transcripts)**, and **HubSpot (3 deal changes)** since yesterday's run.\n\n**Top 3 priorities today:**\n1. Reply to Daniel Klimpel — Grizzlies VP demo needs confirming before her April 2 board readout\n2. Dataflow QBR at 3 PM — CFO Sarah Kim joining for the first time (big signal)\n3. Webinar recording needs editing — 3 companies requested demos\n\nYou have **8 urgent items**, **6 active tasks**, and **6 items waiting on others**. What do you want to dig into?" }]);
  const [chatLoading, setChatLoading] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [view, setView] = useState("queue");
  const chatRef = useRef(null);

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [chatMsgs]);

  const handleChat = useCallback((text) => {
    if (!text.trim()) return;
    setChatMsgs(p => [...p, { role: "user", text }]);
    setChatLoading(true);
    setChatInput("");
    setTimeout(() => {
      const lower = text.toLowerCase();
      let resp = CHAT_RESPONSES.fallback;
      if (lower.match(/grizzl|memphis|tara/)) resp = CHAT_RESPONSES.grizzlies;
      else if (lower.match(/daniel|klimpel/)) resp = CHAT_RESPONSES.daniel;
      else if (lower.match(/pipeline|deals?\b|open/)) resp = CHAT_RESPONSES.pipeline;
      else if (lower.match(/forecast|quota|q1\b|quarter/)) resp = CHAT_RESPONSES.forecast;
      else if (lower.match(/hir|rachel|candidate|recruit/)) resp = CHAT_RESPONSES.hiring;
      else if (lower.match(/andre|luck/)) resp = CHAT_RESPONSES.andre;
      else if (lower.match(/james|kaikis/)) resp = CHAT_RESPONSES.james;
      else if (lower.match(/content|marketing|webinar|blog|calendar/)) resp = CHAT_RESPONSES.content;
      else if (lower.match(/board|deck|presentation/)) resp = CHAT_RESPONSES.board;
      else if (lower.match(/dataflow|morgan|qbr/)) resp = CHAT_RESPONSES.dataflow;
      else if (lower.match(/invoice|techscale|overdue|payment/)) resp = CHAT_RESPONSES.invoice;
      else if (lower.match(/tracker|system|scan|how.*work/)) resp = CHAT_RESPONSES.tracker;
      setChatMsgs(p => [...p, { role: "assistant", text: resp }]);
      setChatLoading(false);
    }, 800 + Math.random() * 600);
  }, []);

  const getItems = () => {
    if (activeTab === TABS[0]) return URGENT;
    if (activeTab === TABS[1]) return ACTIVE;
    if (activeTab === TABS[2]) return WAITING;
    return DATES;
  };
  const items = getItems();
  const filtered = showDone ? items : items.filter(i => !doneIds.has(i.id) && !skippedIds.has(i.id));

  /* ─── styles ─── */
  const s = {
    page: { background: "#FAFAF8", minHeight: "100vh", color: "#1a1a1a" },
    header: { height: 52, display: "flex", alignItems: "center", padding: "0 24px", borderBottom: "1px solid #eee", background: "#fff", gap: 16, position: "sticky", top: 0, zIndex: 10 },
    logo: { width: 28, height: 28, borderRadius: 6, background: "#6C3FE0", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13 },
    title: { fontWeight: 700, fontSize: 15, flex: 1 },
    viewBtn: (active) => ({ padding: "5px 14px", borderRadius: 6, border: "1px solid #ddd", background: active ? "#1a1a1a" : "#fff", color: active ? "#fff" : "#666", fontSize: 12, fontWeight: 600, cursor: "pointer" }),
    avatar: { width: 30, height: 30, borderRadius: "50%", background: "#6C3FE0", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12 },
    metrics: { display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 14, padding: "16px 24px" },
    card: { background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" },
    cardLabel: { fontSize: 11, color: "#888", fontWeight: 500, marginBottom: 4 },
    cardValue: { fontSize: 22, fontWeight: 700 },
    cardSub: { fontSize: 11, color: "#888", marginTop: 2 },
    tabs: { display: "flex", gap: 0, padding: "0 24px", borderBottom: "1px solid #eee", background: "#fff" },
    tab: (a) => ({ padding: "10px 20px", fontSize: 13, fontWeight: a ? 700 : 500, color: a ? "#1a1a1a" : "#888", borderBottom: a ? "2px solid #1a1a1a" : "2px solid transparent", cursor: "pointer", background: "none", border: "none", borderBottomWidth: 2, borderBottomStyle: "solid", borderBottomColor: a ? "#1a1a1a" : "transparent" }),
    grid: { display: "grid", gridTemplateColumns: "1fr 1.1fr 340px", gap: 0, height: "calc(100vh - 210px)" },
    list: { borderRight: "1px solid #eee", overflowY: "auto", maxHeight: "calc(100vh - 210px)", padding: "8px 0" },
    listItem: (sel) => ({ padding: "12px 18px", cursor: "pointer", background: sel ? "#F0EEFB" : "#fff", borderBottom: "1px solid #f4f4f3", transition: "background .12s" }),
    detail: { overflowY: "auto", maxHeight: "calc(100vh - 210px)", padding: "22px 24px" },
    chat: { borderLeft: "1px solid #eee", display: "flex", flexDirection: "column", background: "#fff", maxHeight: "calc(100vh - 210px)" },
  };

  /* ─── metrics ─── */
  const urgentCount = URGENT.filter(i => !doneIds.has(i.id)).length;
  const activeCount = ACTIVE.filter(i => !doneIds.has(i.id)).length;
  const waitingCount = WAITING.length;
  const overdueCount = 3;
  const metrics = [
    { label: "Urgent / Today", value: urgentCount, sub: `${doneIds.size} completed today` },
    { label: "Active Tasks", value: activeCount, sub: "Across 5 workstreams" },
    { label: "Waiting On Others", value: waitingCount, sub: "Oldest: 7 days" },
    { label: "Overdue Items", value: overdueCount, sub: "Invoice + 2 follow-ups" },
    { label: "Sources Scanned", value: USER.sourcesScanned, sub: "Gmail, Cal, Slack, CRM, Notes" },
    { label: "Completed Since Last Run", value: COMPLETED.length, sub: `Last run: ${USER.lastRun}` },
  ];

  const sel = selectedItem || filtered[0] || null;

  if (view === "analytics") {
    return (
      <div style={s.page}>
        <div style={s.header}>
          <div style={s.logo}>⚡</div>
          <div style={s.title}>Daily Task Tracker</div>
          <button style={s.viewBtn(false)} onClick={() => setView("queue")}>Tracker</button>
          <button style={s.viewBtn(true)}>Analytics</button>
          <div style={s.avatar}>{USER.initials}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, padding: 24 }}>
          {/* Task Sources */}
          <div style={s.card}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Tasks by Source</div>
            {TASK_SOURCES.map(t => (
              <div key={t.source} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 80, fontSize: 12, fontWeight: 500 }}>{t.source}</div>
                <div style={{ flex: 1, height: 20, background: "#f4f4f3", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(t.count / 14) * 100}%`, height: "100%", background: t.color, borderRadius: 4 }} />
                </div>
                <div style={{ width: 24, fontSize: 12, fontWeight: 600, textAlign: "right" }}>{t.count}</div>
              </div>
            ))}
          </div>
          {/* Priority Breakdown */}
          <div style={s.card}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Priority Breakdown</div>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-end", height: 140, paddingBottom: 8 }}>
              {PRIORITY_BREAKDOWN.map(p => (
                <div key={p.level} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{p.count}</div>
                  <div style={{ height: p.count * 8, background: p.color, borderRadius: 4, marginBottom: 6 }} />
                  <div style={{ fontSize: 10, color: "#888", fontWeight: 500 }}>{p.level}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Workstream Load */}
          <div style={s.card}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Workstream Load</div>
            {WORKSTREAM_LOAD.map(w => (
              <div key={w.ws} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>{w.ws}</span>
                  <span style={{ fontSize: 11, color: "#888" }}>{w.active + w.waiting + w.done} total</span>
                </div>
                <div style={{ display: "flex", height: 16, borderRadius: 4, overflow: "hidden", background: "#f4f4f3" }}>
                  <div style={{ width: `${(w.active / 15) * 100}%`, background: "#6C3FE0" }} />
                  <div style={{ width: `${(w.waiting / 15) * 100}%`, background: "#FBBF24" }} />
                  <div style={{ width: `${(w.done / 15) * 100}%`, background: "#34A853" }} />
                </div>
              </div>
            ))}
            <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
              {[{ label: "Active", color: "#6C3FE0" }, { label: "Waiting", color: "#FBBF24" }, { label: "Done", color: "#34A853" }].map(l => (
                <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#888" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: l.color, display: "inline-block" }} /> {l.label}
                </div>
              ))}
            </div>
          </div>
          {/* Completion Trend */}
          <div style={s.card}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Completion Trend (Last 7 Days)</div>
            <MiniLine data={COMPLETION_TREND} maxH={80} color="#6C3FE0" />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              {COMPLETION_TREND.map(d => <span key={d.day} style={{ fontSize: 10, color: "#888" }}>{d.day}</span>)}
            </div>
          </div>
        </div>
        {/* Completed items */}
        <div style={{ padding: "0 24px 24px" }}>
          <div style={s.card}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Completed Since Last Run — {USER.lastRun}</div>
            {COMPLETED.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: i < COMPLETED.length - 1 ? "1px solid #f4f4f3" : "none" }}>
                <span style={{ color: "#34A853", fontSize: 14 }}>✓</span>
                <span style={{ fontSize: 12, flex: 1 }}>{c.title}</span>
                <span style={{ fontSize: 11, color: "#888", padding: "2px 8px", background: "#f4f4f3", borderRadius: 4 }}>{c.source}</span>
                <span style={{ fontSize: 11, color: "#888" }}>{c.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* ─── header ─── */}
      <div style={s.header}>
        <div style={s.logo}>⚡</div>
        <div style={s.title}>Daily Task Tracker</div>
        <span style={{ fontSize: 11, color: "#888" }}>Last run: {USER.lastRun}</span>
        <button style={s.viewBtn(true)}>Tracker</button>
        <button style={s.viewBtn(false)} onClick={() => setView("analytics")}>Analytics</button>
        <div style={s.avatar}>{USER.initials}</div>
      </div>

      {/* ─── metrics strip ─── */}
      <div style={s.metrics}>
        {metrics.map((m, i) => (
          <div key={i} style={s.card}>
            <div style={s.cardLabel}>{m.label}</div>
            <div style={s.cardValue}>{m.value}</div>
            <div style={s.cardSub}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* ─── tabs ─── */}
      <div style={s.tabs}>
        {TABS.map(t => <button key={t} style={s.tab(t === activeTab)} onClick={() => { setActiveTab(t); setSelectedItem(null); }}>{t}</button>)}
        <div style={{ flex: 1 }} />
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#888", paddingRight: 12, cursor: "pointer" }}>
          <input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} /> Show resolved
        </label>
      </div>

      {/* ─── grid ─── */}
      <div style={s.grid}>
        {/* list */}
        <div style={s.list}>
          {filtered.map(item => {
            const done = doneIds.has(item.id);
            const skipped = skippedIds.has(item.id);
            return (
              <div key={item.id} style={{ ...s.listItem(sel && sel.id === item.id), opacity: done || skipped ? 0.45 : 1 }} onClick={() => setSelectedItem(item)}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <PriorityDot level={item.priority} />
                  <span style={{ fontSize: 13, fontWeight: 600, flex: 1, textDecoration: done ? "line-through" : "none" }}>{item.title}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  {item.workstream && <WsBadge ws={item.workstream} />}
                  {item.who && <span style={{ fontSize: 11, color: "#888" }}>→ {item.who}</span>}
                  {item.date && <span style={{ fontSize: 11, color: "#888" }}>{item.date}</span>}
                  {item.since && <span style={{ fontSize: 11, color: "#888" }}>Since {item.since}</span>}
                </div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                  {(item.signals || []).slice(0, 2).map((sg, j) => (
                    <span key={j} style={{ fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 4, background: sg.bg, color: sg.color }}>{sg.label}</span>
                  ))}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "#aaa", fontSize: 13 }}>All items resolved ✓</div>}
        </div>

        {/* detail */}
        <div style={s.detail}>
          {sel ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <PriorityDot level={sel.priority} />
                <span style={{ fontSize: 11, fontWeight: 600, color: sel.priority === "critical" ? "#D93025" : sel.priority === "high" ? "#E8710A" : "#888", textTransform: "uppercase", letterSpacing: 0.5 }}>{sel.priority}</span>
                {sel.workstream && <WsBadge ws={sel.workstream} />}
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10, lineHeight: 1.3 }}>{sel.title}</h2>

              {sel.source && (
                <div style={{ marginBottom: 14 }}>
                  <SourceTag source={sel.source} />
                </div>
              )}

              {sel.who && (
                <div style={{ display: "flex", gap: 16, marginBottom: 14, fontSize: 12, color: "#666" }}>
                  <span><strong>Waiting on:</strong> {sel.who}</span>
                  <span><strong>Since:</strong> {sel.since}</span>
                  {sel.lastFollowUp && <span><strong>Last follow-up:</strong> {sel.lastFollowUp}</span>}
                </div>
              )}

              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16 }}>
                {(sel.signals || []).map((sg, j) => (
                  <span key={j} style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 4, background: sg.bg, color: sg.color }}>{sg.label}</span>
                ))}
              </div>

              <div style={{ fontSize: 13, lineHeight: 1.7, color: "#333", marginBottom: 20, whiteSpace: "pre-line" }}>
                {sel.detail.split("\n").map((line, i) => <span key={i}>{renderText(line)}<br /></span>)}
              </div>

              {sel.actions && (
                <div style={{ background: "#F8F7F4", borderRadius: 8, padding: 16, marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#6C3FE0" }}>⚡ Action Items</span>
                    {editingId !== sel.id && <button style={{ fontSize: 11, color: "#6C3FE0", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }} onClick={() => setEditingId(sel.id)}>Edit</button>}
                  </div>
                  {editingId === sel.id ? (
                    <>
                      <textarea style={{ width: "100%", minHeight: 80, fontSize: 12, border: "1px solid #ddd", borderRadius: 6, padding: 10, fontFamily: "inherit", lineHeight: 1.6, resize: "vertical" }} value={editedActions[sel.id] ?? sel.actions} onChange={e => setEditedActions(p => ({ ...p, [sel.id]: e.target.value }))} />
                      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                        <button style={{ padding: "5px 14px", borderRadius: 6, background: "#6C3FE0", color: "#fff", border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer" }} onClick={() => setEditingId(null)}>Save</button>
                        <button style={{ padding: "5px 14px", borderRadius: 6, background: "#fff", color: "#666", border: "1px solid #ddd", fontSize: 12, cursor: "pointer" }} onClick={() => { setEditedActions(p => { const n = { ...p }; delete n[sel.id]; return n; }); setEditingId(null); }}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <ul style={{ fontSize: 12, lineHeight: 1.8, paddingLeft: 18, color: "#444" }}>
                      {(editedActions[sel.id] ?? sel.actions).split(" · ").map((a, i) => <li key={i}>{a.trim()}</li>)}
                    </ul>
                  )}
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {!doneIds.has(sel.id) && !skippedIds.has(sel.id) && (
                  <>
                    <button style={{ padding: "7px 18px", borderRadius: 6, background: "#6C3FE0", color: "#fff", border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer" }} onClick={() => setDoneIds(p => new Set(p).add(sel.id))}>✓ Mark Complete</button>
                    <button style={{ padding: "7px 18px", borderRadius: 6, background: "#fff", color: "#666", border: "1px solid #ddd", fontSize: 12, cursor: "pointer" }} onClick={() => setSkippedIds(p => new Set(p).add(sel.id))}>Skip</button>
                  </>
                )}
                <button style={{ padding: "7px 18px", borderRadius: 6, background: "#fff", color: "#6C3FE0", border: "1px solid #E0DBF5", fontSize: 12, fontWeight: 600, cursor: "pointer" }} onClick={() => { setChatInput(`Tell me more about: ${sel.title}`); }}>Ask Claude</button>
              </div>
            </>
          ) : (
            <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>Select an item to see details</div>
          )}
        </div>

        {/* ─── chat sidebar ─── */}
        <div style={s.chat}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #eee", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 22, height: 22, borderRadius: 5, background: "#6C3FE0", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700 }}>⚡</span>
            Claude — Task Assistant
          </div>
          <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
            {chatMsgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "92%", padding: "10px 14px", borderRadius: 12, background: m.role === "user" ? "#6C3FE0" : "#F4F3F0", color: m.role === "user" ? "#fff" : "#1a1a1a", fontSize: 12, lineHeight: 1.65, whiteSpace: "pre-line" }}>
                {renderText(m.text)}
              </div>
            ))}
            {chatLoading && <div style={{ alignSelf: "flex-start", padding: "10px 14px", borderRadius: 12, background: "#F4F3F0", fontSize: 12, color: "#999" }}>Scanning sources…</div>}
          </div>
          <div style={{ padding: 12, borderTop: "1px solid #eee" }}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {["Pipeline", "Forecast", "Grizzlies", "Hiring", "Andre", "Board deck"].map(q => (
                <button key={q} style={{ padding: "4px 10px", borderRadius: 5, border: "1px solid #E0DBF5", background: "#FAFAF8", fontSize: 11, color: "#6C3FE0", cursor: "pointer", fontWeight: 500 }} onClick={() => handleChat(q)}>{q}</button>
              ))}
            </div>
            <form onSubmit={e => { e.preventDefault(); handleChat(chatInput); }} style={{ display: "flex", gap: 8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask about tasks, deals, people…" style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 12, outline: "none" }} />
              <button type="submit" style={{ padding: "8px 16px", borderRadius: 8, background: "#6C3FE0", color: "#fff", border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Send</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
