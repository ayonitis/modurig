# ModuRig development roadmap

Plan for approximately 8–11 weeks. Durations are rough estimates and assume sequential delivery, prompt feedback and limited fixture scope.

| Phase | Objective and deliverable | Entry dependency | Acceptance gate | Estimate |
| --- | --- | --- | --- | --- |
| 1. Product foundation | Define product scope, data, brand direction and delivery gates in nine documents | Approved brief | Nine consistent documents cover the MVP, exclusions and test cases | 0.5–1 week |
| 2. Brand and design system | Validate visual identity, tokens and responsive component specifications | 1 and approval to proceed | Brand and representative light/dark component states reviewed | 0.75–1 week |
| 3. Application foundation and global layout | Establish routes, shell, theme and fixture contracts | 2 | Shell and navigation work across breakpoints, theme persists, fixture validation passes | 0.75–1 week |
| 4. Homepage and discovery experience | Deliver editorial hero and discovery entry points | 3 | Visitors can reach catalogue, compare discovery, builder, retailers and partnership content | 0.75–1 week |
| 5. Product catalogue | Deliver category views, search and filters | 3–4 | Eight categories and combined filters work with empty and reset states | 1–1.25 weeks |
| 6. Product details and retailer price comparison | Deliver product facts, gallery and offer ranking | 5 | Sponsor placement and independent lowest listed price pass fixtures | 1–1.25 weeks |
| 7. Product comparison | Deliver aligned same-category specifications | 5–6 | Two to four distinct products compare, with missing values and removal handled | 0.75–1 week |
| 8. Standard PC Builder | Deliver eight-slot guided builder and calculations | 5–7 | Status, dependency retention and partial estimate tests pass | 1–1.5 weeks |
| 9. My Workspace, retailers and supporting pages | Complete browser persistence, profiles and informational pages | 6–8 | Local reload and recovery scenarios pass, and internal destinations resolve | 0.75–1 week |
| 10. QA, refinement and release | Validate the integrated demo and prepare it for release | 1–9 | Acceptance matrix passes or documented exceptions are approved | 0.75–1 week |

## One task at a time

Select the next dependency-ready task, agree on its scope and observable checks, then implement and verify it. Record the outcome and unresolved items in [Progress](PROGRESS.md) before selecting the next task. Temporary internal links may be exercised against route placeholders until their destination phases. Phase 2 starts only after user approval.

## Release status

Wave 5 closed the planned Phase 10 verification work. The tested static demo is ready for a controlled release. Release publication requires separate approval. See [Progress](PROGRESS.md#wave-5) and the [release-readiness checklist](ACCEPTANCE_CRITERIA.md#release-readiness-checklist).
