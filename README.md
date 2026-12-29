# HR Attrition

**An interactive machine learning portfolio project comparing Random Forest and Gradient Boosting for historical employee attrition analysis.**

[Live Dashboard](https://prajwal-hr-attrition.vercel.app/) · [Portfolio](https://prajwalpurohit.vercel.app/) · [GitHub Profile](https://github.com/prajwal-purohit)

## Overview

HR Attrition brings two original machine learning experiments into one responsive glassmorphism dashboard. Explore a historical dataset of **1,470 records**, compare two tree-based classifiers on a common 294-record holdout, and examine how the decision threshold affects precision and recall.

### Key features

- Four independent dashboard tabs (Overview, Compare, Scenario lab, Insights), with keyboard navigation and shareable section URLs
- Side-by-side model metrics, confusion matrices and feature importance
- Interactive threshold comparison
- Aggregate dataset exploration by department, overtime and satisfaction
- Preset hypothetical scenarios with uncalibrated model scores
- Responsive, accessible front end with no API keys or database

## Model performance

Metrics are from the 294-record holdout at a 0.50 classification threshold.

| Metric | Random Forest (reproduced) | Gradient Boosting |
|---|---:|---:|
| Accuracy | 87.07% | 87.76% |
| Attrition precision | 66.67% | 60.00% |
| Attrition recall | 5.13% | 23.08% |
| F1 score (attrition) | 9.52% | 33.33% |
| ROC AUC | 0.726 | 0.797 |
| Actual attrition cases detected | 2 of 39 | 9 of 39 |

The majority-class baseline is **86.73%** accuracy. Gradient Boosting detects more historical attrition cases, but both models have limited recall and are not externally validated.

## Technology

| Machine learning | Front end | Deployment |
|---|---|---|
| Python, NumPy, Pandas, scikit-learn | HTML, CSS, JavaScript | Vercel static hosting |
| Jupyter Notebook | Responsive glassmorphism dashboard | GitHub |

## Project structure

```
HR-Attrition/
├── public/          # Website assets and precomputed aggregate model results
├── data/            # Original historical dataset
├── models/          # Original and reproduced model artifacts
├── notebooks/       # Original training notebooks
├── scripts/         # Report generation and local static build
├── tests/           # Model report and static asset checks
├── reference/       # Archived Gradient Boosting Streamlit source
├── package.json
├── requirements.txt
└── vercel.json
```

## Getting started

Clone the repository and run the website locally (Python and Node.js 20+):

```bash
git clone https://github.com/prajwal-purohit/HR-Attrition.git
cd HR-Attrition
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a local production build, use `npm run build`, which runs the tests and creates `dist/`. The static site requires no third-party JavaScript packages.

### Deploy on Vercel

Import the GitHub repository and use **Other** as the Framework Preset. Set the **Root Directory** to `public`, leave Install and Build Commands overridden but empty, and set Output Directory to `.`. This publishes only the verified website assets without requiring Python or Node.js dependency installation on Vercel.

## Reproducibility and provenance

The original Gradient Boosting classifier and notebook are retained. After the separate Random Forest repository became unavailable, the original Random Forest notebook, dataset and fitted preprocessor were recovered from [Data-Science-DataMites](https://github.com/prajwal-purohit/Data-Science-DataMites), with matching Git blob hashes. The Random Forest classifier was reproduced from its notebook (100 trees, gini, maximum depth 5, seed 42). Gradient Boosting's 51-feature preprocessor was rebuilt using the original recipe; Random Forest uses the recovered 34-feature preprocessor.

The aggregate report was generated with scikit-learn 1.8.0 using the original train/test split (80:20, seed 42). The original serialized Gradient Boosting model used version 1.7.2 and the recovered preprocessor version 1.9.0. Cross-version loading can be incompatible; results are a documented reproduction, not a guarantee across versions.

```bash
python -m pip install -r requirements.txt
python scripts/generate_report.py
npm test
```

Only load trusted bundled pickle files. The original notebook and model sources are retained for reproducibility, but are not served by the live website.

## Responsible use

This project is an educational portfolio demonstration, not a tool for individual employment decisions. Original models use sensitive attributes, have limited attrition recall, and have not been independently validated, calibrated or assessed for fairness. The live site does not accept real employee profiles, personal information or employee files. Scenario scores are artificial examples and aggregate associations are not causal. Do not use this project for hiring, termination, compensation, promotions or employee monitoring. Ensure you have permission to redistribute the historical dataset.

---

Developed by [Prajwal Purohit](https://github.com/prajwal-purohit) · Data Science & Machine Learning
