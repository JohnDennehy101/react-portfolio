# Proposal

## Why

The portfolio demonstrates strong full-stack and CI/CD engineering but no machine learning evidence. A rubric-driven, hand-labeled dataset with a comparative evaluation of suitability-scoring approaches (prompt-only vs RAG vs fine-tuned, plus prompt-strategy variants) demonstrates real ML engineering practice — dataset construction, bias-aware labeling methodology, evaluation design, and honest analysis — and produces the data-driven recommendation that the runtime JD-matching feature (a separate follow-up change) will implement. The experiment and its write-up also become blog content.

## What Changes

- New `ml/` Python tooling directory at the repo root, a sibling of the future `frontend/` and `backend/` directories — isolated from the app code, consistent with the monorepo target state. Stack: Python 3.12+ managed with uv, Apple MLX + `mlx-lm` (LoRA fine-tuning), an OpenAI-compatible client for the local OMLX inference server, `sentence-transformers` (embeddings), scipy/scikit-learn (metrics), with open-weight models in MLX format sourced from the Hugging Face Hub.
- A **suitability rubric**: a documented labeling guide with an anchored ordinal scale (0–5), bands (poor / partial / strong), and must-have/nice-to-have weighting rules, used to rate JD-to-CV fit consistently, plus an intended-use note (personal portfolio demo, not a hiring-decision tool).
- A **labeled dataset**: 100+ job descriptions, each manually rated against the rubric with structured must-have/nice-to-have requirement annotations and per-requirement evidence mapping, with a versioned train/validation split committed to the repo. Sources must be permissively licensed (public datasets or synthetic JDs written to the rubric).
- A **structured CV profile**: a versioned, human-verified extraction of skills (with years and evidence references), experience, and projects from current repo content — the evidence base for requirement mapping, retrieval, and prompts, and a preview of the backend's planned `cv-content` data model.
- **Bias-aware labeling methodology**: a separate-pass consistency re-rate of a sample, plus an **independent blind LLM judge** (hosted API) that rates every JD without seeing human ratings; disagreements above a defined threshold are adjudicated by human re-review, the human rating remains the final label, and human–judge agreement is reported.
- **Approaches implemented and compared** on the identical held-out validation split with identical metrics:
  1. Prompt-only baseline (zero-shot LLM with the CV corpus in context)
  2. RAG (sentence-transformer embeddings over the CV/projects corpus, retrieve-then-score)
  3. Fine-tuned model (LoRA adapter via mlx-lm on a small open-weight MLX-format model, trained on the train split, served by OMLX)
- A **prompt-strategy matrix**: for each LLM-scored approach (prompt-only and RAG), a defined set of prompt variants (zero-shot, rubric-anchored, evidence-first, few-shot) is evaluated on the same split; the best variant per approach is selected on validation metrics and reported.
- A **trivial baseline** (majority-band predictor) evaluated with the identical metric set, so approach results are always shown against trivial performance.
- An **evaluation harness**: a single documented command runs all approaches (and the baseline) on the validation split and reports MAE, RMSE, Spearman correlation, banded classification accuracy, bootstrap confidence intervals, per-approach latency, and judge cost estimates, with cached inference outputs, fixed seeds, and recorded model/dataset version digests for reproducibility.
- **Python quality gates in CI**: ruff lint, pytest, and a dataset integrity validator run in the existing pipeline for `ml/` (never model downloads or inference) — the ML code is held to the same standard as the app code.
- A **demo scoring CLI** (`uv run python -m ml.score`): paste a JD, get a rating with evidence references via the selected approach — an instant demo today and the prototype of the runtime endpoint tomorrow.
- A **model card** (`ml/MODEL_CARD.md`) for the fine-tuned adapter and an explicit **limitations section** in the report (single labeler, single CV, small sample, residual judge bias).
- A **comparison report** documenting per-approach and per-prompt-variant results, judge-agreement statistics, per-band error analysis, and an explicit recommendation for the runtime feature's approach. Any outcome (including fine-tuning underperforming) is a valid, reportable result.
- **Out of scope**: the runtime recruiter-facing feature (endpoint + UI) — a separate follow-up change that depends on `add-go-backend-api`; blog post authoring (content follows from the report); production model hosting; hyperparameter optimization beyond a minimal sensible configuration per approach.
- **Depends on**: `add-project-case-studies` for the shared skills dataset (`src/data/skillsData.json`) and `add-cv-download` for the structured experience dataset (`src/data/experienceData.json`), both consumed by the profile builder (task 3.2) — dataset labeling, rubric, and tooling scaffold proceed in parallel; if those changes have not landed, task 3.2 falls back to extracting the respective content from repo content. Independent of `add-go-backend-api`. When the backend lands with admin-managed content, the corpus source can switch to the API without changing the evaluation methodology.

## Capabilities

### New Capabilities

- `jd-suitability-evaluation`: The reproducible evaluation pipeline for JD-to-CV suitability approaches — the rubric-documented dataset contract, blind LLM-judge labeling with adjudication, same-split/same-metrics comparison of all approaches and prompt variants against a trivial baseline, one-command reproducibility, and the comparison report that drives the runtime feature's approach choice.

### Modified Capabilities

- (none — this change adds isolated tooling and data; no existing spec behavior changes)

## Impact

- **Files**: new `ml/` directory (uv-managed Python package, scripts, dataset files, report, model card), `ml/RUBRIC.md`, `ml/data/` docs; `.github/workflows/ci.yml` gains an ml quality-gates job (lint + pytest + validator only). No changes to `src/` or existing specs.
- **Dependencies**: Python 3.12+ managed with uv (`pyproject.toml` + `uv.lock`), with Apple MLX + `mlx-lm`, an OpenAI-compatible client, `sentence-transformers`, scipy/scikit-learn; open-weight models in MLX format from the HF Hub (selection criteria in design.md); the local OMLX server for approach inference; a hosted LLM API for the blind judge (bounded, cached cost). Experiment approach-inference runs locally via OMLX to keep iteration cost at zero; the runtime feature will use a hosted API (decided separately) — the *approach* comparison transfers even if the model differs.
- **Systems**: none external required to run the evaluation locally beyond the judge API and HF Hub model downloads. Dataset sourcing requires checking source licenses before use.
- **Risks**: labeling subjectivity (mitigated by the anchored rubric, consistency re-rate, and blind judge with adjudication); judge's own biases (mitigated by blind protocol, human final authority, and reported agreement); fine-tuning compute (mitigated by LoRA on a small model); small-dataset fine-tune underperformance (accepted — a reportable finding, not a failure); dataset license restrictions (mitigated by license check task + synthetic fallback); prompt-matrix scope creep (mitigated by a fixed variant list).
