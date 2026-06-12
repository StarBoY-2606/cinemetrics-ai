"""
Netflix Recommendation System - Production Master Pipeline Entrypoint
Author: Senior Machine Learning Engineer
Description: Orchestrates the entire training, verification, and comparison loop.
             Triggers raw reading, parses matrices, executes SVD/CF estimators,
             outputs evaluation tables, and prints recommendations.
"""

import os
import argparse
import logging
from src import preprocessing, eda, train_cf, train_svd, evaluate, utils

# Set up clean logs
logger = utils.setup_logger("MainPipeline", "figures/pipeline_run.log")


def main() -> None:
    parser = argparse.ArgumentParser(description="Netflix Recommendation System orchestrator pipeline.")
    parser.add_argument("--raw_dir", type=str, default="data/raw", help="Directory of raw Netflix Prize dataset files.")
    parser.add_argument("--proc_dir", type=str, default="data/processed", help="Directory to save preprocessed CSV subsets.")
    parser.add_argument("--models_dir", type=str, default="models", help="Directory to store fitted model serializations.")
    parser.add_argument("--figures_dir", type=str, default="figures", help="Directory for generated charts and report logs.")
    parser.add_argument("--max_rows", type=int, default=250000, help="Row parsing volume threshold for local run times.")
    parser.add_argument("--config", type=str, default="config.json", help="Path to config.json containing parameters.")
    
    args = parser.parse_args()
    
    logger.info("========================================= STARTING MASTER ML PIPELINE =========================================")
    
    # 1. Hyperparameter Settings check
    logger.info(f"Loading parameters from {args.config}...")
    config = utils.ConfigManager.load_or_create_config(args.config)
    
    # 2. Extract, Transform and Load (ETL) Preprocessing
    logger.info("Step 1: Commencing Data Extract and Preprocessing stage...")
    preprocessing.run_pipeline(
        raw_data_dir=args.raw_dir,
        processed_data_dir=args.proc_dir,
        max_rows=args.max_rows
    )
    
    # 3. Exploratory Data Analysis (EDA)
    logger.info("Step 2: Commencing Exploratory Data Analysis (EDA)...")
    eda.run_eda(
        processed_dir=args.proc_dir,
        figures_dir=args.figures_dir
    )
    
    # 4. Train Model 1: Collaborative Filtering
    logger.info("Step 3: Commencing Model Fitting: User-Based Collaborative Filtering...")
    train_cf.run_training(
        processed_data_dir=args.proc_dir,
        models_dir=args.models_dir
    )
    
    # 5. Train Model 2: Matrix Factorization SVD
    logger.info("Step 4: Commencing Model Fitting: Latent Factor SVD...")
    train_svd.run_training(
        processed_data_dir=args.proc_dir,
        models_dir=args.models_dir
    )
    
    # 6. Evaluate and Compare Model
    logger.info("Step 5: Invoking validation scores (RMSE, MAP@10, Speed)...")
    evaluate.run_evaluation(
        processed_dir=args.proc_dir,
        models_dir=args.models_dir
    )
    
    # 7. Generate Demo Recommendations Output
    logger.info("Step 6: Querying sample outputs...")
    try:
        from src.recommend import NetflixRecommendationEngine
        engine = NetflixRecommendationEngine(
            model_path=os.path.join(args.models_dir, "svd_model.pkl"),
            dataset_path=os.path.join(args.proc_dir, "cleaned_ratings.csv")
        )
        sample_user = int(engine.all_users[0])
        logger.info(f"Successfully simulated top recommendations for User {sample_user}:")
        recs = engine.recommend_movies(sample_user, k=5)
        for rank, (m_id, name, score) in enumerate(recs, 1):
            logger.info(f"  Rank {rank}: {name:<45} (Estimated rating: {score:.2f}/5.0)")
    except Exception as ex:
        logger.error(f"Sample recommendations demo failed: {ex}")
        
    logger.info("========================================= ML PIPELINE FINISHED SUCCESSFULLY =========================================")


if __name__ == "__main__":
    main()
