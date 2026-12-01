# Project memory

## Product intent & audience

- **Student OS**: an intelligent academic companion for students preparing for NCTB SSC/HSC exams.
- Core jobs: understand academic progress, organize syllabus/schedule, track study sessions, identify weak subjects/chapters, manage exams/goals, and know what to focus on next.
- Differentiation: a single connected system — Syllabus → Planning → Studying → Revision → Performance → Next Action — not disconnected dashboard widgets.
- Quality and coherence prioritized over adding more features.

## Brand personality & voice

- Premium but not corporate; minimal but not empty; friendly but not childish; modern but not overly futuristic.
- Feels like a polished international productivity/SaaS product, not a generic school management system.
- "Intelligent academic companion" tone — helpful, actionable, grounded in real data.

## Visual design & UX direction

- **Design language**: Premium Minimalism + Friendly Casualness + Living Interface.
- Soft layered surfaces, subtle depth, refined typography, excellent spacing.
- Elegant borders, subtle shadows, restrained gradients; sophisticated neutral palette with one distinctive accent.
- **Living cards**: cards should feel alive — animated progress rings, study streak feedback, exam countdown urgency, syllabus completion visuals, goal reward states. Subtle, performant animations; respect `prefers-reduced-motion`. Don't animate everything; clear hierarchy and purpose per card.
- Carefully designed empty/loading/success/error states.
- Avoid: generic AI dashboard aesthetics, excessive gradients/glassmorphism, too many colors, overcrowded stats, unnecessary decorative charts, excessive rounding everywhere.
- Reusable shared components and consistent design tokens already established; build on them rather than introducing new UI dependencies.
- `lucide-react` for icons; Tailwind for styling; `@/` path alias for imports.

## Decisions, constraints & rationale

- **Audit-first approach**: existing data layer (syllabus, learning steps, study sessions, exams, goals) is solid and connected — preserve it; don't rebuild from scratch.
- **Dashboard rebuilt around "what should I do next?"**: hero "Recommended next" card uses deterministic priority scoring (chapter incompleteness, upcoming exam proximity, subject weakness, days untouched) to pick the single most important chapter and its exact next learning step.
- Today's priorities: top 5 chapters ranked by urgency with visible reasoning.
- Exam prep overview: countdown + subject syllabus completeness, urgency colors (red ≤7d, amber ≤21d).
- "Due for revision" card: learned chapters untouched 10+ days.
- All analytics/insights must come from real stored user data — never fabricated.
- Deterministic logic preferred for intelligence; AI API only where language understanding or personalized explanation adds genuine value.
- Study sessions should update chapter study history, record time, reflect progress, schedule revision, update analytics, and influence future recommendations.
- Phased plan: Audit → Design System → UI Redesign → Functional Improvements → Intelligence → QA. Verify existing functionality after each phase.
- Don't break existing routes, auth, DB structures, or working features without clear reason.

## Open questions & assumptions

- **Assumes** existing auth, database persistence, and backend authorization are functional and user-scoped; needs verification as work continues.
- **Open**: auto-scheduling revision from completed study sessions (next planned step).
- **Open**: optional recall questions after study timer sessions (next planned step).
- **Open**: refreshing Planner and Syllabus pages in the new living-card style (consistency pass pending).
- **Open**: extent of NCTB SSC/HSC syllabus structure already seeded vs. needs expansion.
- **Open**: whether an AI API integration is currently wired or only anticipated for future intelligent interaction.