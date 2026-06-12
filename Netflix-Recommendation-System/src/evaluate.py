"""
Netflix Recommendation System - Model Evaluation Pipeline
Author: Senior Machine Learning Engineer
Description: Computes statistical accuracy (RMSE) and business matching/ranking
             precision measures (MAP@10 with relevance threshold of 3.5)
             over the test data partition. Shows direct model comparisons.
"""

import os
import time
import logging
import pickle
from typing import Dict, Any, List, Set, Tuple
import pandas as pd
import numpy as np

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s]: %(message)s')
logger = logging.getLogger("Evaluate")


class RecommenderEvaluator:
    """
    Ingests trained models and test frames, conducting precision metrics
    comparisons and latency reports.
    """
    
    def __init__(self, test_path: str, relevance_threshold: float = 3.5):
        self.test_path = test_path
        self.relevance_threshold = relevance_threshold
        
        logger.info(f"Loading evaluation test set from {test_path}...")
        self.test_df = pd.read_csv(self.test_path)
        
    def calculate_rmse(self, model: Any) -> float:
        """
        Computes Root Mean Squared Error between true ratings and predictions.
        """
        squared_errors = []
        for row in self.test_df.itertuples(index=False):
            u, m, r_true = int(row.UserID), int(row.MovieID), float(row.Rating)
            r_pred = model.predict_rating(u, m)
            squared_errors.append((r_true - r_pred) ** 2)
            
        return float(np.sqrt(np.mean(squared_errors)))

    def calculate_map_at_k(self, model: Any, k_items: int = 10) -> float:
        """
        Computes Mean Average Precision @ K (MAP@k) for the model.
        Relevance is defined as true rating >= self.relevance_threshold.
        We group test set by users, rank top predicted test items, and calculate AP@K.
        """
        average_precisions = []
        
        # Group actual reviews in test set by user
        user_grouped = self.test_df.groupby('UserID')
        
        for user_id, group in user_grouped:
            # Gather all test items with actual scale
            true_ratings = {int(row.MovieID): float(row.Rating) for row in group.itertuples(index=False)}
            relevant_items = {m for m, r in true_ratings.items() if r >= self.relevance_threshold}
            
            if not relevant_items:
                # If there are no positive ratings in the test set, we exclude user from MAP calculation
                continue
                
            # Score each items tested for this user
            movie_predictions: List[Tuple[int, float]] = []
            for movie_id in true_ratings.keys():
                pred = model.predict_rating(user_id, movie_id)
                movie_predictions.append((movie_id, pred))
                
            # Rank predictions from highest to lowest estimation
            movie_predictions.sort(key=lambda x: x[1], reverse=True)
            top_predictions = [m for m, _ in movie_predictions[:k_items]]
            
            # Evaluate Average Precision at K (AP@K)
            num_hits = 0
            sum_precs = 0.0
            
            for rank, item_id in enumerate(top_predictions):
                if item_id in relevant_items:
                    num_hits += 1
                    precision_at_rank = num_hits / (rank + 1)
                    sum_precs += precision_at_rank
                    
            ap_score = sum_precs / min(len(relevant_items), k_items)
            average_precisions.append(ap_score)
            
        return float(np.mean(average_precisions)) if average_precisions else 0.0

    def evaluate_model(self, model_path: str, model_name: str) -> Dict[str, Any]:
        """Provides full metrics dashboard for a specific model path."""
        logger.info(f"Loading {model_name} binary from {model_path}...")
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"{model_name} file not found at {model_path}.")
            
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
            
        logger.info(f"Measuring RMSE on test set for {model_name}...")
        rmse_score = self.calculate_rmse(model)
        
        logger.info(f"Measuring MAP@10 ranking quality for {model_name}...")
        map_score = self.calculate_map_at_k(model, k_items=10)
        
        # Measure inference latency (per-query speed)
        logger.info(f"Profiling query latency on {model_name}...")
        latencies = []
        sample_rows = self.test_df.head(100) # Benchmark first 100 rows
        
        for row in sample_rows.itertuples(index=False):
            t0 = time.time()
            model.predict_rating(int(row.UserID), int(row.MovieID))
            latencies.append(time.time() - t0)
            
        avg_latency_ms = float(np.mean(latencies) * 1000)
        
        results = {
            "Model Name": model_name,
            "RMSE": f"{rmse_score:.5f}",
            "MAP@10": f"{map_score:.5f}",
            "Avg Single Query Latency": f"{avg_latency_ms:.3f} ms"
        }
        
        logger.info(f"================ {model_name.upper()} RESULTS ================")
        for k, v in results.items():
            logger.info(f"{k}: {v}")
        logger.info("=====================================================")
        return results


def run_evaluation(processed_dir: str, models_dir: str) -> None:
    """Invokes system validation of both SVD and CF."""
    test_path = os.path.join(processed_dir, "test.csv")
    if not os.path.exists(test_path):
        logger.error(f"Test set missing at {test_path}. Unable to execute verification.")
        return
        
    evaluator = RecommenderEvaluator(test_path)
    
    cf_path = os.path.join(models_dir, "cf_model.pkl")
    svd_path = os.path.join(models_dir, "svd_model.pkl")
    
    reports = []
    
    # Evaluate SVD
    try:
        svd_results = evaluator.evaluate_model(svd_path, "Matrix Factorization (SVD)")
        reports.append(svd_results)
    except Exception as e:
        logger.error(f"Unable to evaluate SVD model: {e}")
        
    # Evaluate CF
    try:
        cf_results = evaluator.evaluate_model(cf_path, "Collaborative Filtering (CF)")
        reports.append(cf_results)
    except Exception as e:
        logger.error(f"Unable to evaluate CF model: {e}")
        
    # Print comparison matrix
    if len(reports) == 2:
        logger.info("\n========= MODEL PERFORMANCE COMPARISON MATRIX =========")
        print(f"{'Metric':<30} | {'CF Model':<20} | {'SVD Model':<20}")
        print("-" * 76)
        print(f"{'RMSE':<30} | {reports[1]['RMSE']:<20} | {reports[0]['RMSE']:<20}")
        print(f"{'MAP@10':<30} | {reports[1]['MAP@10']:<20} | {reports[0]['MAP@10']:<20}")
        print(f"{'Inference Latency':<30} | {reports[1]['Avg Single Query Latency']:<20} | {reports[0]['Avg Single Query Latency']:<20}")
        logger.info("=====================================================\n")


if __name__ == "__main__":
    run_evaluation("data/processed", "models")
