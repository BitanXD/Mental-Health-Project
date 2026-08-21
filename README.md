# 🧠 Student Mental Health Score Predictor

> *Predicting student well-being through social media habits, lifestyle patterns, and academic behavior.*

---

## 📌 Problem Statement

We are predicting a student's **Mental Health Score** *(continuous score from ~3 to ~10)* using their social media habits, study time, sleep, physical activities, and stress level.

> This is a **Regression Problem** as the target is a number, not a category.

---

## 📂 Dataset

**`Student_Social_Media_And_Mental_Health_Impact.csv`** — 5,000 students, 13 columns

### 🔍 Feature Overview

| Category | Features |
|---|---|
| 👤 Demographics | `Age`, `Gender`, `Country` |
| 📱 Platform Usage | `Avg_Daily_Usage_Hours`, `Daily_Unlocks`, `Most_Used_Platform`, `Purpose_Of_Use` |
| 🛌 Lifestyle | `Study_Hours`, `Sleep_Hours_Per_Night`, `Physical_Activity_Hours` |
| 🎓 Academic | `Academic_Level` |
| 😰 Well-being | `Stress_Level` |
| 🎯 Target | `Mental_Health_Score` |

---

## 📁 Project Structure

```
Student Mental Health/
│
├── 📂 datasets/
│   └── Student_Social_Media_And_Mental_Health_Impact.csv
│
├── 📓 mental_health_model.ipynb
├── 🤖 Mental_Health_Model.pkl
├── 🐍 main.py
├── 🌐 index.html
├── 🎨 styles.css
├── ⚡ script.js
└── 📄 requirements.txt
```

---

## 🧰 Technology Used

- **Python, FastAPI, and Pydantic:** REST API development, request validation, and prediction serving.
- **Pandas and scikit-learn:** Data preparation, feature engineering, preprocessing, regression modelling, and evaluation.
- **HTML, CSS, and JavaScript:** Responsive frontend for collecting student information and displaying prediction results.
- **Joblib:** Serialization and loading of the trained machine learning pipeline.

---

## ✅ Project Progress

### 1. 🔬 Exploratory Data Analysis (EDA)

- **Shape:** 5,000 rows × 13 columns
- **Missing Values:** None (all columns fully populated)
- **Duplicates:** 2 duplicate rows found and removed
- **Data Types:** 5 float64, 2 int64, 6 object (categorical)
- **Descriptive Stats:**
  - Age range: 18–24 (mean ≈ 20.8)
  - Avg daily usage: 1.0–8.8 hrs (mean ≈ 5.1 hrs)
  - Mental Health Score range: 3.6–9.4 (mean ≈ 6.2)

**Visualizations performed:**
- 📊 Distribution of `Mental_Health_Score` — approximately normal
- 📦 Boxplot: `Stress_Level` vs `Mental_Health_Score` — clear negative trend (higher stress → lower score)
- 📉 Scatter: `Avg_Daily_Usage_Hours` vs `Mental_Health_Score`
- 📦 Boxplot: `Academic_Level` vs `Mental_Health_Score`
- 🔥 Correlation heatmap of numerical features
- 📊 Histograms of all numerical features

**Key Insights:**
- `Stress_Level` shows the strongest negative relationship with mental health
- `Sleep_Hours_Per_Night` positively correlates with mental health score
- `Study_Hours` is right-skewed → log transformation applied during preprocessing
- `Country` was grouped into clusters (`Grouped_Country`) to reduce high cardinality

---

### 2. ⚙️ Feature Engineering & Preprocessing

**Feature columns used for modelling:**

| Type | Columns | Preprocessing Applied |
|---|---|---|
| Skewed Numeric | `Study_Hours` | Log1p transform → Standard Scaler |
| Normal Numeric | `Age`, `Avg_Daily_Usage_Hours`, `Daily_Unlocks`, `Physical_Activity_Hours`, `Sleep_Hours_Per_Night` | Standard Scaler |
| Ordinal | `Stress_Level` | Ordinal Encoder (`Low → Medium → High → Very High`) |
| Nominal | `Gender`, `Academic_Level`, `Most_Used_Platform`, `Purpose_Of_Use`, `Grouped_Country` | One-Hot Encoder |

**Train-Test Split:**
- Split ratio: **70% train / 30% test** (`test_size=0.30, random_state=42`)

---

### 3. 🔧 Preprocessing Pipeline (ColumnTransformer)

Built a `ColumnTransformer` with four sub-pipelines to handle each feature group cleanly:

```python
preprocessor = ColumnTransformer([
    ('Skewed',        skew_pipeline,    ['Study_Hours']),
    ('Plain_Numeric', numeric_pipeline, ['Age', 'Avg_Daily_Usage_Hours', ...]),
    ('Ordinal',       ordinal_pipeline, ['Stress_Level']),
    ('Normal',        normal_pipeline,  ['Gender', 'Academic_Level', ...])
])
```

Each sub-pipeline handles its transformations automatically — no data leakage between train and test.

---

### 4. 🤖 Model Building

#### Linear Regression (Baseline)

Wrapped in a full sklearn `Pipeline` (preprocessor + model):

| Metric | Value |
|---|---|
| R² (Train) | 0.7237 |
| R² (Test) | 0.7398 |
| MAE | 0.5362 |

> ✅ Well-balanced — neither overfitting nor underfitting

---

#### Random Forest Regressor

Also wrapped in a full sklearn `Pipeline`:

| Metric | Value |
|---|---|
| R² (Train) | 0.9808 |
| R² (Test) | 0.8776 |
| MAE | 0.3472 |

> ⚠️ Significant train-test gap indicates overfitting — hyperparameter tuning applied

---

### 5. 🎛️ Hyperparameter Tuning (Random Forest)

Used `RandomizedSearchCV` with 5-fold cross-validation (`cv=5`, `n_iter=15`, `scoring='r2'`):

**Search space:**
```python
param_distributions = {
    'random forest__n_estimators':      [100, 200, 300],
    'random forest__max_depth':         [5, 10, 15],
    'random forest__min_samples_split': [2, 5, 10],
    'random forest__min_samples_leaf':  [1, 2, 4]
}
```

**Best parameters found:**
```python
{
    'n_estimators': 200,
    'max_depth': 15,
    'min_samples_split': 5,
    'min_samples_leaf': 2
}
```

**Tuned Model Results:**

| Metric | Value |
|---|---|
| R² (Train) | 0.9547 |
| R² (Test) | 0.8650 |
| MAE | 0.3689 |

> 📉 Reduced overfitting gap from ~10.3% → ~8.9% at a minor cost to test accuracy

---

### 6. 📊 Model Evaluation Summary

| Model | R² (Test) | R² (Train) | MAE | MSE (RMSE) |
|---|---|---|---|---|
| Linear Regression | 0.7398 | 0.7237 | 0.5362 | 0.6760 |
| Random Forest | **0.8776** | 0.9808 | **0.3472** | 0.4637 |
| Random Forest Tuned | 0.8650 | 0.9547 | 0.3689 | 0.4869 |

> 🏆 **Random Forest (untuned)** achieves the best test R² and MAE. The tuned version reduces overfitting at a minor accuracy trade-off.

---

### 7. 💾 Model Export

The best pipeline (`rf_pipeline`) was serialized using `joblib` for production use:

```python
import joblib
joblib.dump(rf_pipeline, 'Mental_Health_Model.pkl')
```

> The `.pkl` file is ready for integration with a **FastAPI** backend.

---

### 8. 🚀 Backend API and Frontend

- Completed a FastAPI backend in `main.py` with a `/predict` POST endpoint.
- Added Pydantic validation for demographic, social media, academic, lifestyle, and stress-level inputs.
- Added a responsive frontend using `index.html`, `styles.css`, and `script.js`.
- Connected the frontend to the API and verified a successful prediction response.

### 9. 📍 Project Status

✅ Machine learning model completed and exported

✅ FastAPI backend completed

✅ Responsive frontend completed and connected to the backend

⏳ **Pending:** Deploy the backend and frontend to a public hosting platform and configure the production API URL.

---

## 📦 Dependencies

```
fastapi
uvicorn
pydantic
numpy
pandas
matplotlib
seaborn
scikit-learn
joblib
```

---

## 🛠️ How to Run

1. Clone the repository.
2. Install dependencies:
   ```bash
  pip install -r requirements.txt
   ```
3. Start the FastAPI backend:
  ```bash
  uvicorn main:app --reload
  ```
4. Open `index.html` in a browser while the API is running on `http://127.0.0.1:8000`.
5. Use `http://127.0.0.1:8000/docs` to explore the interactive API documentation.
6. To reproduce the model training, open `mental_health_model.ipynb` in Jupyter or Google Colab and run the cells in order.

---

<div align="center">
  <sub>Built with ❤️ | Student Mental Health Research Project</sub>
</div>
