# Tasks

Ordered by dependency. Each task states its verification. Reference `design.md` (D-numbers) and the `jd-suitability-evaluation` spec. The dataset labeling (group 2) is the long pole and can proceed in parallel with tooling scaffold (group 3) once the rubric and schema are fixed. The split freezes only after judge adjudication (2.4) completes, since adjudication can change labels.

## 1. Rubric and dataset schema (D1)

- [ ] 1.1 Write `ml/RUBRIC.md`: the 0–5 anchored scale (written anchor for every point), the poor/partial/strong band definitions, the must-have/nice-to-have weighting rules (a missing must-have caps the rating; the strong band requires all must-haves met), the labeling guide (how to read a JD, what counts as evidence in the CV corpus, edge cases), and the intended-use note (personal portfolio demo rating fit for this specific CV, not a hiring-decision tool). Verify: a second reader can assign a rating to a sample JD using only the rubric and reach the same band.
- [ ] 1.2 Define the dataset file format: `ml/data/jds.jsonl` schema (id, text, source, license, must_haves, nice_to_haves, per-requirement met/missing evidence, human rating, band, judge rating, adjudication note) and the split manifest format (seed, train/validation assignment). Verify: schema documented in `ml/data/README.md` with one example record.

## 2. Dataset construction (D2, D3, D7, D8)

- [ ] 2.1 Source candidate JDs: collect from permissively-licensed public sources, record license per source, scrub personal data, and fill gaps with synthetic JDs written to the rubric. Verify: every candidate JD has a recorded source and license; no unclear-rights sources remain; target pool ≥ 120 JDs (allowing for rejects).
- [ ] 2.2 Label the dataset: for each of 100+ JDs, extract the must-have/nice-to-have requirement structure (LLM-assisted draft, human-verified per D10), map each must-have to met/missing evidence referencing structured CV profile entries (D11), and rate against the rubric including its weighting rules, recording everything in `ml/data/jds.jsonl`. Verify: ≥ 100 labeled JDs covering all three bands, each with source, license, requirement annotations, evidence mapping, rating, and band populated.
- [ ] 2.3 Consistency check: re-rate a ~10% sample in a separate pass without reference to the first ratings; record both ratings. Verify: agreement (exact-match rate and mean absolute difference) computed and recorded in `ml/data/README.md`; if agreement is poor, rubric refined and affected JDs re-labeled (D7).
- [ ] 2.4 Blind LLM judge pass: run the hosted-API judge over every JD with the blind prompt (JD + rubric + structured requirement lists + corpus, never the human rating); cache outputs; flag disagreements ≥2 points and adjudicate each by human re-review, recording the final label and adjudication note. Verify: every JD has a judge rating; all flagged disagreements have an adjudication note; human–judge agreement statistics computed and recorded in `ml/data/README.md` (D8).
- [ ] 2.5 Freeze the split: generate the 70/30 stratified-by-band train/validation split with a fixed seed; write the split manifest. Verify: manifest records seed and assignments; validation band distribution roughly matches the full dataset; split is reproducible by re-running the split script (D3).

## 3. Tooling scaffold (D4, D5, D11)

- [ ] 3.1 Create the `ml/` Python project with uv: directory layout, `pyproject.toml` + `uv.lock` pinning the stack (Python 3.12+, mlx, mlx-lm, openai, sentence-transformers, scipy, scikit-learn), uv setup instructions in `ml/README.md`, and `.venv` gitignored. Verify: a fresh `uv sync` succeeds and `uv run python -m ml --help` (or equivalent entry point) runs.
- [ ] 3.2 Build the structured CV profile: script that merges the shared skills dataset (`src/data/skillsData.json` from `add-project-case-studies` — skills with years of experience and project evidence references), project entries from `src/data/projectsData.json`, and experience entries from `src/data/experienceData.json` (from `add-cv-download`) into `ml/data/cv_profile.json` (D11). Verify: the profile covers every project, every skill in the shared dataset, and every role in the experience dataset; every skill entry carries an evidence reference; re-running after a site content change updates the profile.
- [ ] 3.3 Write the corpus builder: script that builds the retrieval corpus from the structured profile (itself built from the shared skills dataset) and current repo content into `ml/data/corpus.jsonl` with chunk ids derived from profile entries. Verify: running the builder produces a corpus whose content matches the site's current content; re-running after a content or profile change updates the corpus.
- [ ] 3.4 Write the dataset integrity validator (`uv run python -m ml.validate`): checks schema conformance, band/rating consistency, and split leakage against the committed dataset (D12). Verify: passes on the real dataset; fails with a descriptive error on a deliberately broken record (e.g. band inconsistent with rating, validation JD in train split).

## 4. Approach implementations (D5, D9)

- [ ] 4.1 Prompt-only baseline: module that scores a JD against the full corpus in context via the local OMLX server (OpenAI-compatible API), returning a 0–5 rating as structured JSON. Verify: scores a sample validation JD and outputs a rating in range with a short rationale.
- [ ] 4.2 RAG approach: module that embeds structured profile entries as retrieval units (sentence-transformers), retrieves top-k per JD (per must-have where annotations exist), and scores via the OMLX endpoint grounded in retrieved evidence. Verify: retrieval returns relevant profile entries for a sample JD (inspectable), and scoring produces a 0–5 rating.
- [ ] 4.3 Fine-tuned approach: LoRA training script via mlx-lm on the train split (small open-weight model in MLX format, selected per D5 criteria, documented config) plus a scoring module that loads the adapter via OMLX and predicts ratings. Verify: training runs end-to-end on the train split and the OMLX-served adapter scores a sample validation JD; base model, revision digest, and config recorded.
- [ ] 4.4 Prompt-strategy matrix: module implementing the fixed variant set (zero-shot, rubric-anchored, evidence-first, few-shot from train split only) with structured JSON output, applicable to both prompt-only and RAG scoring. Verify: each variant scores a sample JD; few-shot examples demonstrably come only from the train split (D9).

## 5. Evaluation harness (D6)

- [ ] 5.1 Implement the metrics module: MAE, RMSE, Spearman correlation vs manual ratings, banded classification accuracy, and bootstrap confidence intervals, computed identically for every approach and the baseline. Verify: unit tests with hand-computed expected values pass.
- [ ] 5.2 Implement the trivial baseline: majority-band predictor evaluated through the same metrics path. Verify: baseline metrics appear in results for the same validation split.
- [ ] 5.3 Implement the evaluation command: single entry point (`uv run python -m ml.evaluate`) that runs all approaches, all prompt variants, and the baseline over the validation split; caches inference outputs keyed by (approach, variant, JD, config hash); uses fixed seeds; records model revision digests and dataset file hash in results; writes `ml/results/metrics.json` + a summary. Verify: full run completes; re-run reuses cache (no redundant inference) and reproduces metrics; validation JDs never appear in training/few-shot inputs (spot-check logged inputs); per-variant metrics are present for prompt-only and RAG.
- [ ] 5.4 Add latency and cost tracking to the harness: p50/p95 inference latency per approach and judge API cost estimates (tokens × published price), recorded in `ml/results/metrics.json` (D14). Verify: results contain latency and cost fields for every approach and the judge.

## 6. Report and docs

- [ ] 6.1 Write the comparison report (`ml/REPORT.md`): per-approach and per-prompt-variant metrics tables with confidence intervals, trivial-baseline comparison, methodology summary (rubric, structured CV profile, split, consistency + judge agreement results), per-band and per-must-have error analysis (which must-haves each approach misses), a production-readiness section (latency and cost per approach), an explicit limitations section (single labeler, single CV, small sample, residual judge bias, local-model quality ceiling), observed failure modes per approach, and an explicit evidence-backed recommendation for the runtime feature's approach. Verify: report contains all required sections; recommendation cites specific measured numbers; any approach underperformance is reported honestly rather than hidden.
- [ ] 6.2 Update `ml/README.md` with the uv setup (`uv sync`) and one-command evaluation instructions (`uv run python -m ml.evaluate`), dataset regeneration steps (including the judge pass), and pointers to rubric/data/report. Verify: following the README from a fresh clone reproduces the evaluation command successfully.
- [ ] 6.3 Update root `README.md` and `AGENTS.md` with the `ml/` directory purpose and the evaluation command. Verify: every command named in the docs exists and runs as written.

## 7. Quality gates and demo (D12, D13, D15)

- [ ] 7.1 Write the pytest suite for `ml/`: corpus builder, split reproducibility, cache behavior, schema validation, and metrics (extending 5.1). Verify: `uv run pytest` passes from a fresh `uv sync`.
- [ ] 7.2 Add ruff configuration and lint the codebase. Verify: `uv run ruff check ml/` and `uv run ruff format --check ml/` exit 0.
- [ ] 7.3 Add an ml quality-gates job to `.github/workflows/ci.yml`: ruff + pytest + `ml.validate`, running on the existing triggers, never downloading models or running inference (D12). Verify: YAML parses (`npx -y yaml-lint`); the job's steps contain no model-download or evaluate commands.
- [ ] 7.4 Implement the demo scoring CLI (`uv run python -m ml.score`): accepts a JD (file or stdin), scores it with the config-selected approach via OMLX, and prints rating, band, evidence references, and rationale (D13). Verify: scores a sample JD end-to-end and the output includes all four elements; the command reuses the harness scoring modules.
- [ ] 7.5 Write `ml/MODEL_CARD.md` for the fine-tuned adapter: intended use, training data, evaluation metrics, limitations (D15). Verify: all four sections present and consistent with the report's numbers.

## Workflow follow-up

- After all tasks complete, run the archive workflow (`/openspec-archive-change`) so the `jd-suitability-evaluation` spec lands in `openspec/specs/`.
- The comparison report's recommendation is the input to the follow-up runtime-feature change (recruiter-facing JD matcher), which depends on `add-go-backend-api` and should be proposed separately.
- Blog content can be drafted from `ml/REPORT.md` (methodology, blind-judge labeling, three-way approach + prompt-strategy comparison, and honesty about what won and why).
