# Design

## Context

The repo is currently frontend-only (React 19 + Vite + TS, content hardcoded in `src/data/projectsData.json` and the about-section components). The `add-go-backend-api` change (in flight, not yet implemented) will restructure into `frontend/` + `backend/` with admin-managed CV/projects content. This change adds an isolated `ml/` Python tooling directory at the repo root and must not constrain the monorepo layout. The runtime JD-matching feature is a separate follow-up change that depends on the backend; this change only produces the dataset, the comparison, and the recommendation. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- A defensible, rubric-driven labeled dataset (100+ JDs) with measured labeling consistency AND an independent blind LLM judge with adjudication.
- A fair comparison of approaches AND prompt strategies on an identical held-out split with identical metrics, always shown against a trivial baseline.
- One-command reproducibility with recorded version digests, and a report that makes the runtime approach decision evidence-backed.
- Zero recurring cost during experiment iteration (local inference for approaches; bounded, cached cost for the judge).

**Non-Goals:**
- The runtime endpoint/UI (follow-up change, depends on `add-go-backend-api`).
- Blog post authoring (the report is the raw material).
- Production model hosting or serving infrastructure.
- Exhaustive hyperparameter or prompt tuning — a fixed, documented configuration and variant matrix per approach.

## Decisions

### D1: Rubric scale — anchored 0–5 ordinal with three bands
Ratings use a 0–5 scale where each point has a written anchor (e.g. 0 = no relevant experience, 3 = meets most core requirements, 5 = exceptional match exceeding requirements). Bands for classification metrics: poor (0–1), partial (2–3), strong (4–5). An anchored ordinal scale is faster to apply consistently than a 0–100 scale, supports ordinal metrics (MAE/RMSE/Spearman) directly, and the bands give a classification view recruiters understand. The rubric also defines weighting rules for must-have versus nice-to-have requirements (for example, a missing must-have caps the rating, and the strong band requires all must-haves met), so ratings stay comparable across sessions. The full rubric with anchors lives in a versioned doc (`ml/RUBRIC.md`) — it is the inter-rater reliability artifact for a single-labeler dataset — and carries an intended-use note: this is a personal portfolio demonstration of suitability *for this specific CV*, not a general hiring-decision tool.
Alternatives: 0–100 continuous scale — rejected: false precision, slower to label consistently; binary relevant/not — rejected: too coarse for ordinal metrics.

### D2: Dataset sourcing — license-checked public JDs plus synthetic fallback
JDs come from permissively-licensed public sources where available; anything with unclear rights is excluded, and synthetic JDs written to the rubric fill gaps (especially for role types underrepresented in public data). All JDs are scrubbed of personal data. The license check is an explicit task before labeling begins, and the dataset records each JD's source and license.
Alternatives: scrape live job boards — rejected: ToS and license risk, brittle; use only synthetic JDs — rejected: less realistic variety, weaker demo story.

### D3: Split — 70/30 stratified by band, fixed seed, versioned files
The dataset is stored as versioned files (JSONL) in `ml/data/`: `jds.jsonl` (all labeled JDs with source, license, structured must-have/nice-to-have requirement annotations with per-requirement met/missing evidence, human rating, band, and judge rating) and a split manifest recording the seed and assignment. The split is stratified by band so the validation set represents all rating levels, and is frozen only after judge adjudication completes (adjudication can change labels). Fixed seed makes the split reproducible; the manifest makes it auditable.
Alternatives: random unstratified split — rejected: small dataset risks a validation set missing a band; k-fold — rejected: unnecessary complexity for a single held-out comparison.

### D4: Corpus source — current repo content now, API later
The CV/projects corpus that prompt-only and RAG draw on is built from current repo content by a corpus-builder script, including the structured CV profile (D11). Skills and project entries come from the shared skills dataset (`src/data/skillsData.json`) and projects data introduced by `add-project-case-studies` — one source of truth shared with the site's skills UI, not a re-extracted copy. When `add-go-backend-api` lands with admin-managed content, the corpus builder and profile extraction gain an API source — the profile previews the backend's planned `cv-content` data model; the evaluation methodology is unchanged. This keeps the experiment independent of the backend while acknowledging the future data source.
Alternatives: hand-maintained corpus copy in `ml/` — rejected: dual source of truth that drifts from the site.

### D5: Stack and approaches — named tooling, local approach inference
**Stack:** Python 3.12+ managed with uv (`pyproject.toml` + `uv.lock`, commands via `uv run` — the lockfile extends the D6 reproducibility story to dependency installs), Apple MLX + `mlx-lm` (LoRA fine-tuning), an OpenAI-compatible client for the local OMLX server (all LLM inference), `sentence-transformers` (embeddings), scipy/scikit-learn (metrics). Models are open-weight from the HF Hub in MLX format (`mlx-community` conversions), selected by documented criteria: parameter class small enough for local inference (1–4B for the scored/fine-tuned model), permissive license, and recent instruction-tuned release; the exact models chosen are recorded in the report with their HF revision digests. Embedding model: a small sentence-transformers model (e.g. MiniLM/BGE class), recorded likewise. OMLX serves all LLM inference locally via its OpenAI-compatible API, so no local transformers-based inference is needed.
**Approaches:**
1. **Prompt-only**: zero-shot LLM scoring with the corpus in context (the strongest cheap baseline).
2. **RAG**: sentence-transformer embeddings over chunked corpus, retrieve top-k chunks per JD, then LLM scoring grounded in retrieved evidence.
3. **Fine-tuned**: LoRA adapter via mlx-lm on a small open-weight MLX-format model, trained on the train split to predict the rating; OMLX serves the adapted model.
All approach inference runs locally through the OMLX server (OpenAI-compatible API) so iterating on 100+ JDs × approaches × prompt variants costs nothing. The runtime feature will use a hosted API (decided in that change) — the comparison is at the *approach* level, which transfers across models; the report notes this explicitly.
Alternatives: hosted API for approach inference — rejected: per-run cost on every iteration of a 100+ JD eval across a prompt matrix; comparing only fine-tune vs RAG without prompt-only — rejected: missing the baseline that makes the comparison credible.

### D6: Eval harness — one command, cached inference, fixed seeds, version digests, CIs
`uv run python -m ml.evaluate` runs all approaches, all prompt variants, and the trivial baseline over the validation split and writes `ml/results/metrics.json` plus a human-readable summary. Inference outputs are cached per (approach, variant, JD, config hash) so re-runs only recompute what changed. Seeds are fixed where the stack allows; residual nondeterminism is documented. Every result records the model revision digests and dataset file hash it was produced from. Metrics include bootstrap confidence intervals (resampling over validation JDs) so small-sample uncertainty is visible rather than hidden. The trivial baseline (majority-band predictor) runs through the same metrics path.
Alternatives: notebook-based evaluation — rejected: not reproducible as a command; per-approach separate scripts — rejected: invites split/metric drift between approaches, which the spec forbids; point estimates only — rejected: hides small-sample uncertainty.

### D7: Labeling consistency — re-rate ~10% in a separate pass
After initial labeling, a ~10% sample is re-rated in a separate session (ideally days later) without looking at the first ratings; agreement (exact-match rate and mean absolute difference) is reported in the dataset docs. This is the single-labeler honesty mechanism and a strong blog point.
Alternatives: no consistency check — rejected: indefensible methodology for a portfolio claiming rigor; double-labeling everything — rejected: doubles the labeling effort for marginal gain.

### D8: Blind LLM judge — independent second rating with human adjudication
A hosted-API LLM rates every JD **blind** — the judge prompt contains the JD, the rubric, the structured requirement lists, and the corpus, but never the human rating, so it cannot anchor on it. Judge outputs are cached (bounded cost: one pass over the dataset). Disagreements of ≥2 points on the 0–5 scale are flagged for human re-review; the human rating remains the final label — the judge informs, it does not override. Human–judge agreement statistics are reported alongside the consistency results. The judge's own biases are a residual risk, mitigated by the blind protocol, human final authority, and transparent agreement reporting rather than claimed away.
Alternatives: judge sees human rating and "confirm/correct" — rejected: anchoring bias, defeats the purpose; judge overrides human labels automatically — rejected: removes human authority and hides disagreement; local model as judge — rejected: a weak local judge adds little signal over the human consistency check; the point is an *independent external* opinion.

### D9: Prompt-strategy matrix — fixed variants, structured output, per-approach selection
For each LLM-scored approach (prompt-only, RAG), a fixed matrix of prompt variants is evaluated on the validation split: (a) zero-shot direct rating, (b) rubric-anchored (scale anchors embedded in the prompt), (c) evidence-first (model quotes supporting corpus evidence before rating), (d) few-shot (examples drawn only from the train split). All variants request structured JSON output (rating + rationale) for reliable parsing. The best variant per approach is selected on validation metrics and reported; the matrix is fixed in advance to prevent tuning-on-validation scope creep.
Alternatives: open-ended prompt tinkering — rejected: unbounded scope and validation overfitting; variants applied only to prompt-only — rejected: RAG scoring quality is equally prompt-dependent.

### D10: Requirement-structure annotation — must-haves vs nice-to-haves
During labeling, each JD's requirements are extracted into structured `must_haves` and `nice_to_haves` lists, and each must-have is mapped to met/missing evidence in the CV corpus. Extraction is LLM-assisted (a draft list per JD) with human verification and correction — the same human-authority pattern as the judge — because fully manual extraction across 100+ JDs roughly doubles labeling time. The annotations make every rating auditable (which must-haves were met or missed), feed the rubric's weighting rules (D1), and give the approaches structured inputs: prompts can include the requirement lists, and RAG can retrieve evidence per must-have rather than generic top-k chunks. The report's error analysis breaks misses down per must-have.
Alternatives: holistic rating without structure — rejected: unauditable ratings and inconsistent weighting between sessions; fully manual extraction — rejected: effort cost on 100+ JDs with no quality gain over verified LLM drafts.

### D11: Structured CV profile — skills, experience, projects as data
The CV side is structured once, not per-JD: a profile-builder script produces `ml/data/cv_profile.json` by merging the shared skills dataset (`src/data/skillsData.json` — skills with years of experience and project evidence references, maintained by `add-project-case-studies` as the single source of truth that also powers the site's skills UI), project entries from `src/data/projectsData.json`, and experience entries from the structured `src/data/experienceData.json` (introduced by `add-cv-download`, the same single-source pattern that also feeds the site's `/cv` page and generated PDF). This is one-time work with leverage across every downstream step: per-must-have evidence mapping (task 2.2) checks structured skill entries instead of hoping a text chunk mentions the skill; RAG embeds profile entries as retrieval units instead of arbitrary chunks; prompts and the blind judge receive the profile as context. The shared dataset also previews the `cv-content` data model planned in `add-go-backend-api` — when the backend lands, the profile can be sourced from the API (same pattern as D4) rather than re-extracted. Structure improves inputs, not judgment: ratings still come from the LLM/human, and the profile is shared evidence infrastructure for all approaches, not a separate hybrid approach. Dependency: the profile builder consumes `add-project-case-studies`'s skills dataset (its task 7.1) and `add-cv-download`'s experience dataset (its task 5.1); if those changes have not landed, the respective content is extracted from repo content as a fallback and swapped to the shared datasets when they land.
Alternatives: raw text chunks only — rejected: imprecise evidence mapping and retrieval; a fourth "hybrid" deterministic-matching approach — rejected: scope creep; re-extracting skills into a private `ml/` copy — rejected: dual source of truth that drifts from the site; structure serves all approaches as shared infrastructure.

### D12: Python quality gates — ruff + pytest + validator in CI
The `ml/` code is held to the same engineering standard as the app code: ruff (lint + format) and pytest run in the existing CI pipeline, plus a dataset integrity validator (`uv run python -m ml.validate`) checking schema conformance, band/rating consistency, and split leakage against the committed dataset. CI runs lint, unit tests, and the validator only — never model downloads or inference — so the job stays fast and free. Unit tests cover the corpus builder, split reproducibility, cache behavior, schema validation, and metrics.
Alternatives: no CI for ml/ — rejected: the repo's brand is CI rigor; untested ML code undermines it; running the full eval in CI — rejected: model downloads and inference make CI slow and costly.

### D13: Demo scoring CLI — `ml.score`
A documented command (`uv run python -m ml.score`) scores an arbitrary job description with the selected approach (config-set, defaulting to the report's recommendation) and prints the rating, band, evidence references, and rationale. It reuses the same scoring modules as the harness, so the runtime feature's endpoint will wrap the identical code path — the CLI is the demo today and the prototype of the endpoint tomorrow.
Alternatives: demo only via the eval harness — rejected: eval output is aggregate metrics, not a per-JD demo a recruiter can watch; building the web UI now — rejected: out of scope, depends on the backend.

### D14: Latency and cost tracking
The harness wraps every inference call with timing and records p50/p95 latency per approach; judge cost is estimated from token counts × the provider's published price. Results and the report gain a production-readiness section: what a rating costs in time and money, which the runtime feature needs for its own design decisions.
Alternatives: metrics only — rejected: the runtime handoff would lack viability data; precise cost metering — rejected: estimates from token counts are sufficient and provider bills are not accessible programmatically.

### D15: Model card and explicit limitations
The fine-tuned approach ships `ml/MODEL_CARD.md` (intended use, training data, evaluation metrics, limitations), and the report gains an explicit Limitations section: single labeler, single CV, ~100 samples, residual judge bias, and the local-model quality ceiling. Professional ML practice, and it pre-empts the "yes but" questions a technical recruiter will ask.
Alternatives: limitations implied by the methodology section — rejected: explicit is stronger and cheaper than implied.

## Risks / Trade-offs

- [Labeling subjectivity drift over 100+ JDs] → Mitigated by D1 anchors, D7 consistency re-rate, and D8 blind judge with adjudication; if agreement is poor, the rubric is refined and affected JDs re-labeled before the split freezes.
- [Requirement annotation roughly doubles labeling effort] → Mitigated by D10: LLM-assisted extraction drafts with human verification, the same human-authority pattern as the judge.
- [Judge has its own biases] → Mitigated by D8: blind protocol, human final authority, reported agreement stats; residual judge bias is acknowledged in the report rather than claimed away.
- [Fine-tune underperforms on 100 examples] → Accepted and expected to be a possible outcome; the spec treats any measured result as valid. LoRA on a small model keeps the compute cost of finding out low.
- [Dataset license restrictions discovered late] → Mitigated by D2: license check is a task *before* labeling; synthetic fallback always available.
- [Local model quality too low for meaningful scores] → Mitigated by D5 selection criteria (largest local model the machine comfortably runs); if local quality is insufficient, the final recorded run may use a hosted API for approach inference (cost bounded, documented).
- [Prompt matrix becomes tuning-on-validation] → Mitigated by D9: fixed variant list defined in advance; selection is reported transparently.
- [Eval nondeterminism undermines reproducibility claims] → Mitigated by D6 caching + fixed seeds + version digests + documented residual nondeterminism.
- [Tool reads as a hiring-decision product] → Mitigated by D1 intended-use note and report framing: personal portfolio demo rating fit for one specific CV.
- [CI job accidentally downloads models or runs inference] → Mitigated by D12: the ml CI job runs lint + unit tests + validator only; task 7.3 verifies the job contains no model-download or evaluate commands.
- [Scope creep into the runtime feature] → Guarded by the explicit out-of-scope list; the report's recommendation is the handoff artifact.

## Migration Plan

No migration — this is additive tooling. Implementation order: rubric → dataset (the long pole, 100+ manual ratings plus judge pass) → tooling scaffold → approaches + prompt matrix → harness → report. The dataset can be labeled incrementally; the split freezes only after adjudication; evaluation starts once the split is frozen. Rollback: delete `ml/`; nothing else in the repo is touched.

## Open Questions

- None blocking. Exact model choices (fine-tune base model, embedding model, judge model) are deferred to implementation per the D5/D8 selection criteria and recorded with revision digests in the report; they don't change the specs or task breakdown.
