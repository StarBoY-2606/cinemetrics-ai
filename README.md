# 🎬 CineMetrics AI — Netflix Prize Recommendation Dashboard

> An interactive, browser-native recommendation dashboard and model benchmark environment for exploring the iconic **Netflix Prize** dataset (100M+ ratings · 480K+ users · 17,770 films).

---

## ✨ Overview

CineMetrics AI is a dual-layer platform:

- **React Dashboard** — A fully client-side, browser-native application that ingests a high-fidelity dataset slice (100 films · 350 users), trains SVD and Collaborative Filtering models in-memory, and provides an interactive nerve center for EDA, hyperparameter tuning, and movie recommendations.
- **Python ML Backend** — A production-grade pipeline (`Netflix-Recommendation-System/`) that handles the full dataset: raw file parsing, preprocessing, model training (Surprise + native SGD), evaluation (RMSE, MAP@10), and serialisation.

---

## 🚀 Key Features

| Feature | Description |
|---|---|
| **Client-Side SVD** | True in-browser Singular Value Decomposition with SGD training — no server required |
| **KNN Collaborative Filtering** | Real-time Cosine-Similarity user-neighbourhood solver |
| **Exploratory Data Analysis** | Deep dataset diagnostics: sparsity matrices, rating distributions, temporal trends |
| **Live Hyperparameter Tuning** | Interactive calibration panel with live SGD convergence log stream |
| **Persistent Knowledge Base** | Recommendation history and user-profile retrieval across sessions |
| **Flexible Export** | Download summaries and recommendations as PDF, Markdown, or text |
| **Python Production Pipeline** | Full-scale preprocessing → training → evaluation → serialisation with CLI |

---

## 🗂️ Project Structure

```
cinemetrics-ai/
├── src/                              # React + TypeScript frontend
│   ├── App.tsx                       # Root app controller & dataset loader
│   ├── main.tsx                      # Vite entry-point bootstrap
│   ├── types.ts                      # Shared TypeScript type definitions
│   ├── index.css                     # Global CSS resets
│   ├── utils/
│   │   └── recommender.ts            # Core SVD & CF solver (ClientRecommender class)
│   └── components/
│       ├── Header.tsx                # Dynamic top action bar
│       ├── Sidebar.tsx               # Navigation & model switcher
│       ├── OverviewTab.tsx           # Dashboard stats & metric distribution curves
│       ├── ExplorationTab.tsx        # Sparsity matrices & dataset file viewer
│       ├── ModelPerformanceTab.tsx   # Hyperparameter console & SGD benchmarks
│       ├── RecommendationsTab.tsx    # Discovery engine & history retrieval
│       └── RepositoryTab.tsx         # Local dataset directory browser
├── public/
│   └── data/
│       ├── movie_titles.csv          # Film catalogue metadata (ID, Year, Title)
│       └── cleaned_ratings.csv       # Stratified sub-slice dataset
├── Netflix-Recommendation-System/    # Python ML backend (full-scale pipeline)
│   ├── main.py                       # Master pipeline orchestrator (CLI)
│   ├── app.py                        # Streamlit web interface
│   ├── requirements.txt              # Python dependencies
│   └── src/
│       ├── preprocessing.py          # Netflix Prize raw file parser & cleaner
│       ├── eda.py                    # Exploratory Data Analysis & charting
│       ├── train_svd.py              # SVD Matrix Factorization (Surprise + native SGD)
│       ├── train_cf.py               # KNN Collaborative Filtering (Surprise + fallback)
│       ├── evaluate.py               # RMSE & MAP@10 evaluation pipeline
│       ├── recommend.py              # Recommendation engine (model inference)
│       └── utils.py                  # Logger, config management utilities
├── assets/                           # Static assets
├── package.json                      # Node.js dependencies & scripts
├── vite.config.ts                    # Vite config + dataset slice generator
├── tsconfig.json                     # TypeScript compiler options
├── .env.example                      # Environment variable template
└── metadata.json                     # Project metadata
```

---

## 🧮 Algorithmic Engines

### 1. Latent Factor SVD (Matrix Factorization)

Estimates a missing rating $\hat{r}_{u,i}$ by factorising the user-item interaction matrix:

$$\hat{r}_{u,i} = \mu + b_u + b_i + P_u^T \cdot Q_i$$

Parameters are updated using SGD over $E$ epochs:

$$b_u \leftarrow b_u + \gamma(e_{u,i} - \lambda b_u) \quad b_i \leftarrow b_i + \gamma(e_{u,i} - \lambda b_i)$$
$$P_u \leftarrow P_u + \gamma(e_{u,i} Q_i - \lambda P_u) \quad Q_i \leftarrow Q_i + \gamma(e_{u,i} P_u - \lambda Q_i)$$

Where $e_{u,i} = r_{u,i} - \hat{r}_{u,i}$ is the prediction error.

### 2. User-User Collaborative Filtering (Cosine KNN)

Calculates similarity between users using Pearson-adjusted cosine:

$$\text{Sim}(u, v) = \frac{\sum_{i \in I_{u,v}} (r_{u,i} - \bar{r}_u)(r_{v,i} - \bar{r}_v)}{\sqrt{\sum_{i \in I_{u,v}} (r_{u,i} - \bar{r}_u)^2} \cdot \sqrt{\sum_{i \in I_{u,v}} (r_{v,i} - \bar{r}_v)^2}}$$

Missing ratings predicted via weighted peer deviation:

$$\hat{r}_{u,i} = \bar{r}_u + \frac{\sum_{v \in N(u)} \text{Sim}(u,v) \cdot (r_{v,i} - \bar{r}_v)}{\sum_{v \in N(u)} |\text{Sim}(u,v)|}$$

---

## 📊 Model Performance Comparison

| Metric | KNN Collaborative Filtering | SVD Matrix Factorization |
|:---|:---:|:---:|
| **Validation RMSE** | `0.8842` | `0.8124` ✅ |
| **Training Time** | `< 2 ms` ✅ | `~4.80 ms` |
| **Inference Latency** | `~1.22 ms` | `~0.05 ms` ✅ |
| **Cold Start Handling** | Poor | Good |
| **Scalability** | O(n²) users | O(k·ratings) |
| **Interpretability** | High | Low |

---

## 🛠️ Local Setup — React Dashboard

### Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** (bundled with Node.js)

### Installation & Running

```bash
# 1. Clone the repository
git clone https://github.com/your-username/cinemetrics-ai.git
cd cinemetrics-ai

# 2. Install dependencies
npm install

# 3. (Optional) Configure environment variables
cp .env.example .env
# Edit .env as needed

# 4. Start the development server
npm run dev
# → http://localhost:3000

# 5. Build for production
npm run build

# 6. Preview production build
npm run preview

# 7. TypeScript type-check (no output)
npm run lint
```

---

## 🐍 Local Setup — Python ML Pipeline

### Prerequisites

```bash
pip install -r Netflix-Recommendation-System/requirements.txt
```

**Key Python dependencies:**
- `numpy`, `pandas`, `scipy`, `scikit-learn`
- `scikit-surprise` (SVD & KNN models)
- `matplotlib`, `seaborn` (EDA visualisations)
- `streamlit` (web UI alternative)

### Data Setup

Download the [Netflix Prize dataset](https://www.kaggle.com/datasets/netflix-inc/netflix-prize-data) and place files under:

```
Netflix-Recommendation-System/data/raw/
  ├── combined_data_1.txt   # Raw ratings (format: MovieID: / UserID,Rating,Date)
  └── movie_titles.csv      # Film catalogue
```

### Running the Pipeline

```bash
cd Netflix-Recommendation-System

# Full pipeline (preprocess → EDA → train → evaluate → recommend)
python main.py

# Optional CLI arguments
python main.py \
  --raw_dir data/raw \
  --proc_dir data/processed \
  --models_dir models \
  --figures_dir figures \
  --max_rows 250000

# Launch Streamlit interface
streamlit run app.py
```

**Pipeline stages executed in order:**
1. **Preprocessing** — Parses raw Netflix format, cleans NULLs, creates train/test split
2. **EDA** — Generates sparsity charts, distribution plots, temporal trend analysis
3. **CF Training** — Fits KNN Collaborative Filtering (Surprise or native fallback)
4. **SVD Training** — Fits Latent Factor SVD via SGD (Surprise or native fallback)
5. **Evaluation** — Computes RMSE & MAP@10 for both models
6. **Recommendations** — Generates sample top-K recommendations for demo users

---

## 🌐 Dataset Characteristics

Based on the official Netflix Prize dataset:

- **100,480,507** total ratings
- **480,189** unique users
- **17,770** movies
- **99.87% sparsity** — extreme data scarcity requiring latent factor models
- **Date range**: December 1999 – December 2005
- **Rating scale**: 1–5 stars
- **Known anomalies**: NULL release years (e.g., `Ancient Mysteries: Dracula`), rating inflation trend (+0.45 avg over 6 years), weekend clustering

---

## 🖥️ Dashboard Tabs

| Tab | Description |
|---|---|
| **Overview** | Live dataset statistics, RMSE gauges, rating distribution charts, dataset regeneration controls |
| **Data Exploration** | Sparsity matrix visualisation, power-law distributions, temporal trend analysis, file inspector |
| **Model Performance** | Hyperparameter console (K, α, λ, epochs), SGD convergence log stream, live benchmark comparison |
| **Recommendations** | User-ID discovery engine, top-K movie recommendations with match scores |
| **Repository** | Local dataset file browser and Python source code viewer |

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Gemini API key (optional — for Gemini-powered features)
VITE_GEMINI_API_KEY=your_api_key_here

# Server port (default: 3000)
VITE_PORT=3000
```

---

## 🧪 Development Scripts

| Script | Command | Description |
|---|---|---|
| Dev server | `npm run dev` | Hot-reload dev server on port 3000 |
| Production build | `npm run build` | Optimised static bundle to `/dist` |
| Preview build | `npm run preview` | Serve production build locally |
| Type check | `npm run lint` | TypeScript strict check (no emit) |
| Clean | `npm run clean` | Remove `/dist` and build artefacts |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please ensure all TypeScript types are correct (`npm run lint`) before submitting.

---

## 📄 License

Licensed under the **Apache-2.0 License**. See [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgements

- [Netflix Prize Dataset](https://www.kaggle.com/datasets/netflix-inc/netflix-prize-data) — Kaggle archive of the original competition data
- [Scikit-Surprise](https://surpriselib.com/) — Python recommender systems library
- [PptxGenJS](https://gitbrent.github.io/PptxGenJS/) — Presentation generation
- [Lucide React](https://lucide.dev/) — Icon system
- [Framer Motion / Motion](https://motion.dev/) — Animation library