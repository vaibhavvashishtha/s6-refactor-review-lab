# Case: The Refactor That Must Not Repeat the Outage

Trackwell Logistics delivers Kartly's orders. Its tracking service polls the carriers' APIs for about
**50,000 active shipments** at any time and feeds the tracking dashboard that customers, Kartly and
Trackwell's operations team watch all day.

**NorthStar Express** goes live on the service in **three weeks**. Over the weekend Rahul asked Claude Code to
refactor the carrier layer so NorthStar plugs in cleanly. The result is **PR 214**: seven changes, every test
green.

Eighteen months ago a "small cleanup" of this same service caused **INC-0611**: six hours of dashboard outage
on a peak shipping day (`docs/s6/incident-INC-0611.md`). Sunita Rao, Trackwell's operations director, still
brings it up on every status call. Since then the team has one rule: **no generated change merges without an
evidence-based review.**

Farhan, the delivery lead, asked Meera for a reviewer who won't just approve it. Today that's you.

**Your job:** review PR 214 against `docs/s6/review-checklist.md`. For each change decide accept, accept with
edit, or reject, and cite evidence: the command you ran and what it showed. Then reconcile your decisions with
a partner.

**What you hand in:** `docs/s6/decisions.md`, filled in.
**Checkpoint:** each decision cites evidence: `npm run decisions -- --check` ends with `✓ DECISIONS CHECK PASSED`.
