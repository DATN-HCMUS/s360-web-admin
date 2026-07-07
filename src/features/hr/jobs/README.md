# HR Jobs Feature

This module is the feature-first entry point for HR Jobs.

Current status:

- Feature-local API and hooks are implemented under `api/`, `hooks/`, and `model/`.
- Jobs page implementations are now under `features/hr/jobs/pages`.
- Jobs shared UI components are now under `features/hr/jobs/components`.

Cleanup status:

- Legacy bridge files in `src/pages/hr/` and `src/pages/hr/components/` for Jobs are removed.

Next step:

- Continue migrating remaining HR modules (candidates/events/interviews/reviews) into feature-first folders.
