# HR Attrition

A unified, responsive data science portfolio project combining the original **Gradient Boosting** and **Random Forest** HR attrition experiments. The website uses a polished glassmorphism interface with two-model performance cards, interactive decision thresholds, confusion matrices, feature importance, aggregate historical dataset charts and fixed hypothetical scenarios.

## Deploy on Vercel

1. Extract this ZIP. Upload the contents of the `HR-Attrition` folder to your GitHub repository (or push with Git).
2. In Vercel, choose **Add New → Project**, import that repository, and select **Other** for Framework Preset.
3. Keep the repository root as the Root Directory. The included `vercel.json` configures `npm run build` and the `dist` output automatically.
4. Click Deploy. No API keys, database or environment variables are required.

No remote repository or deployment has been modified by this package. Before sharing the repository, ensure you have the right to redistribute the supplied educational dataset. The build serves only the public static site, not raw dataset files, notebooks or pickles.

## Run locally

Node.js 20+ and Python are needed to run the local preview script.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Or generate the static production output using `npm run build` and serve `dist/` with a local HTTP server. Run `npm test` for the included report integrity checks.

## Project structure

- `public/`: responsive HTML, CSS, JavaScript and generated aggregate model results
- `models/`: original Gradient Boosting classifier and original Random Forest preprocessor, plus explicitly labelled reproduced/rebuilt artifacts
- `notebooks/`: original Gradient Boosting and Random Forest training notebooks
- `data/`: original HR dataset, retained for reproducibility (not copied to the live site)
- `reference/gradient-boosting/`: older Gradient Boosting UI, requirements and preprocessing recipe for reference only
- `scripts/generate_report.py`: training/reproduction and report generation
- `scripts/build.mjs`: static Vercel build
- `tests/`: report/build tests

## Model provenance and results

The original Gradient Boosting repository was copied from `prajwal-purohit/HR-Attrition`. The Random Forest repository became unavailable during the merge. Exact copies of its original notebook, dataset and preprocessing artifact were recovered from `prajwal-purohit/Data-Science-DataMites`, verified against the earlier repository Git blob hashes.

The original Random Forest model pickle was not recoverable. It has been **reproduced**, not represented as the original artifact, using the exact parameters from the original notebook (100 trees, max depth 5, gini, seed 42) and the recovered fitted preprocessor. The Gradient Boosting classifier is the original saved artifact; its 51-feature preprocessor is rebuilt using the original repository's provided recipe. The RF pipeline uses 34 transformed features. They cannot share one preprocessing artifact.

The export runs in scikit-learn 1.8.0. The original Gradient Boosting and RF preprocessor pickles were created in versions 1.7.2 and 1.9.0 respectively. The generation script captures version warnings and this comparison should be treated as a reproduction, not a guarantee across future library versions. Original artifacts are preserved. The reported threshold-0.50 confusion matrices reproduce the verification results (RF [[254, 1], [37, 2]] and GB [[249, 6], [30, 9]]). The majority-class baseline is 86.73% and the holdout contains 294 records.

| Model | Accuracy | Attrition recall | Attrition precision |
|---|---:|---:|---:|
| Random Forest (reproduced) | 87.07% | 5.13% | 66.67% |
| Gradient Boosting | 87.76% | 23.08% | 60.00% |

To regenerate results in an isolated Python environment, run `pip install -r requirements.txt` and `python scripts/generate_report.py`. Only load the trusted bundled pickle files; pickle is executable deserialization. The public website requires no Python runtime because the aggregate results were generated ahead of time.

## Responsible use

This project is an educational/portfolio demonstration, not an HR decision-support system. Models were trained on historical records with sensitive attributes; neither is externally validated, calibrated or fairness assessed. Recall for actual attrition is low. The website does not accept personal information, employee files, custom employee records or batch scoring. Scenario outputs are based solely on fixed hypothetical profiles and are explicitly uncalibrated model scores. Do not use the site for hiring, compensation, termination, promotion, employee monitoring or individual employment decisions. Aggregate relationships are not causal.

Built for Prajwal Purohit's data science portfolio.
