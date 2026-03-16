# HR Scholarships Feature

This folder is the new feature-first home for HR Scholarships.

Migration status:

- Step 1 completed: feature skeleton created.
- API/Query hooks now run directly from feature-local `api/` and `hooks/` layers.
- Scholarship page implementations are now under `features/hr/scholarships/pages`.
- Scholarship shared UI extraction is in progress in `features/hr/scholarships/components` (cards, detail helpers, tag-input blocks).
- Legacy bridge files in `src/pages/hr/` for Scholarships are removed.

Next migration tasks:

1. Move presentational UI blocks into `features/hr/scholarships/components/`.
2. Continue reducing dependency on global `types/index.ts` with feature-local types.
