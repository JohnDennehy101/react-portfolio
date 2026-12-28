# Spec Delta

## Purpose

Defines the reproducible evaluation pipeline for JD-to-CV suitability approaches: the rubric-documented labeled dataset contract, blind LLM-judge labeling with adjudication, same-split/same-metrics comparison of all approaches and prompt variants against a trivial baseline, one-command reproducibility, and the comparison report that drives the runtime feature's approach choice.

## ADDED Requirements

### Requirement: The dataset is labeled per a documented rubric with a held-out split
The dataset MUST consist of job descriptions rated against a documented suitability rubric with an anchored ordinal scale and defined bands. The dataset MUST be split into train and validation portions, MUST be versioned in the repository, and validation job descriptions MUST NOT be used for training or few-shot prompt construction.

#### Scenario: Labeling follows the rubric
- **WHEN** a job description is added to the dataset
- **THEN** it carries a rubric scale rating and band assigned per the documented labeling guide

#### Scenario: Validation split is held out
- **WHEN** the fine-tuned approach is trained or few-shot examples are selected
- **THEN** only train-split job descriptions are used, and the validation split remains unseen until evaluation

### Requirement: Job descriptions carry structured requirement annotations
Each dataset job description MUST carry structured must-have and nice-to-have requirement lists, with per-requirement met or missing evidence against the CV corpus, and ratings MUST follow the rubric's documented weighting rules for must-have versus nice-to-have requirements.

#### Scenario: Annotations are recorded
- **WHEN** a job description is labeled
- **THEN** its must-have and nice-to-have requirements are extracted and each must-have records met or missing evidence from the corpus

#### Scenario: Weighting rules are applied
- **WHEN** a rating is assigned
- **THEN** the rating respects the documented weighting rules, such as a missing must-have capping the rating and the strong band requiring all must-haves met

### Requirement: The CV corpus includes a structured profile
The CV/projects corpus MUST include a versioned structured profile of skills (with years or proficiency and evidence references), experience entries, and project entries with technology stacks, built from repository content. Evidence mapping for must-have requirements MUST reference profile entries, and retrieval units for embedding-based approaches MUST be derived from the profile.

#### Scenario: Profile is built
- **WHEN** the corpus is built
- **THEN** the structured profile covers the site's projects and CV content with evidence references

#### Scenario: Evidence mapping uses the profile
- **WHEN** a must-have requirement is mapped
- **THEN** the met/missing evidence references specific profile entries rather than unstructured text

### Requirement: Labeling consistency is measured
A sample of the dataset MUST be re-rated in a separate pass, and the agreement between the two rating passes MUST be reported alongside the dataset.

#### Scenario: Consistency sample is re-rated
- **WHEN** the dataset is complete
- **THEN** a documented sample of job descriptions has two independent human ratings and the agreement between passes is reported

### Requirement: An independent LLM judge blind-rates the dataset
An external LLM MUST independently rate every dataset job description without access to the human ratings (blind protocol). Disagreements above a defined threshold MUST be adjudicated by human re-review, human–judge agreement MUST be reported, and the human rating MUST remain the final label.

#### Scenario: Judge rates blind
- **WHEN** the judge pass runs
- **THEN** every job description receives a judge rating produced without access to the human ratings

#### Scenario: Disagreements are adjudicated
- **WHEN** the judge rating and human rating differ by more than the defined threshold
- **THEN** the job description is flagged for human re-review and the final label reflects the adjudicated rating

#### Scenario: Agreement is reported
- **WHEN** the dataset is documented
- **THEN** human–judge agreement statistics are reported alongside the consistency results

### Requirement: All approaches are compared on the same split with the same metrics
Every suitability approach (prompt-only, RAG, fine-tuned) MUST be evaluated on the identical validation split, and every approach MUST report the same metric set: MAE, RMSE, Spearman correlation against the manual ratings, and banded classification accuracy.

#### Scenario: Harness evaluates every approach
- **WHEN** the evaluation runs
- **THEN** each approach produces scores for every validation job description and the metric set is computed identically for each

#### Scenario: Metrics are comparable across approaches
- **WHEN** the evaluation results are inspected
- **THEN** each approach's metrics are directly comparable because the split, metrics, and band definitions are shared

### Requirement: Prompt strategies are evaluated per LLM-scored approach
For every approach that scores via LLM prompting (prompt-only and RAG), a defined matrix of prompt strategies MUST be evaluated on the same validation split, and the best-performing variant per approach MUST be selected by validation metrics and reported.

#### Scenario: Prompt matrix is evaluated
- **WHEN** the evaluation runs
- **THEN** each prompt variant produces scores for the validation split under the shared metric set

#### Scenario: Best variant is selected and reported
- **WHEN** the evaluation results are inspected
- **THEN** the selected variant per approach is the one with the best validation metrics and the selection is documented

### Requirement: Approaches are compared against a trivial baseline
A trivial baseline predictor (for example, always predicting the majority band or the mean rating) MUST be evaluated with the identical metric set on the same validation split, and every approach's results MUST be reported alongside the baseline's.

#### Scenario: Baseline is evaluated
- **WHEN** the evaluation runs
- **THEN** the trivial baseline produces metrics on the same validation split under the shared metric set

#### Scenario: Results show baseline context
- **WHEN** results are reported
- **THEN** each approach's metrics are shown next to the baseline's so trivial performance is visible

### Requirement: The ml tooling passes the repository's quality gates in CI
The `ml/` Python code MUST pass ruff lint and pytest in the CI pipeline, including a dataset integrity validator that checks schema conformance, band/rating consistency, and split leakage. CI MUST NOT download models or run inference.

#### Scenario: CI runs ml checks
- **WHEN** a change touches `ml/`
- **THEN** the pipeline runs ruff and pytest for `ml/` and fails on any violation

#### Scenario: Validator catches bad data
- **WHEN** a dataset record violates the schema or the split leaks validation job descriptions into training inputs
- **THEN** the validator fails with a descriptive error

### Requirement: The evaluation is reproducible with one command
A single documented command MUST run the full evaluation — all approaches, prompt variants, and the baseline over the validation split — and produce the metrics and report artifacts, using fixed seeds, cached inference outputs, and recorded model and dataset version digests so repeated runs are deterministic and cheap.

#### Scenario: Fresh run reproduces results
- **WHEN** the documented evaluation command runs on a fresh checkout with the dataset present
- **THEN** it produces the same metrics as the recorded results (up to documented nondeterminism), reusing cached inference outputs where available

#### Scenario: Production figures are recorded
- **WHEN** the evaluation runs
- **THEN** per-approach inference latency and judge API cost estimates are recorded alongside the metrics

### Requirement: A scoring command demonstrates the selected approach
A documented command MUST score an arbitrary job description using the selected approach and output the rating with supporting evidence references.

#### Scenario: Score a job description
- **WHEN** the scoring command runs with a job description
- **THEN** it outputs a 0–5 rating, band, and the evidence references supporting the rating

### Requirement: A comparison report recommends a runtime approach
The evaluation results MUST be documented in a comparison report that presents per-approach and per-prompt-variant metrics, judge-agreement statistics, per-band error analysis, latency and cost figures, and an explicit limitations section, and states which approach the runtime JD-matching feature should use, with justification grounded in the measured results.

#### Scenario: Report drives the runtime decision
- **WHEN** the comparison report is read
- **THEN** it contains the results tables and an explicit, evidence-backed recommendation for the runtime feature

### Requirement: The fine-tuned model has a model card
The fine-tuned approach MUST ship a model card documenting intended use, training data, evaluation metrics, and limitations.

#### Scenario: Model card is present
- **WHEN** the fine-tuned approach is implemented
- **THEN** `ml/MODEL_CARD.md` documents intended use, training data, metrics, and limitations
