"""
Netflix Recommendation System - Collaborative Filtering Training Pipeline
Author: Senior Machine Learning Engineer
Description: Trains a K-Nearest Neighbors (KNN) User-Based Collaborative Filtering
             model using Surprise or fallback matrix operations, logs execution
             speeds, and persists model parameters.
"""

import os
import time
import logging
import pickle
from typing import Tuple, Dict, Any
import pandas as pd
import numpy as np

# Try importing from surprise library; supply robust fallback matrices for seamless submissions
try:
    from surprise import Dataset, Reader, KNNWithMeans
    from surprise.model_selection import train_test_split as surprise_split
    SURPRISE_AVAILABLE = True
except ImportError:
    SURPRISE_AVAILABLE = False

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s]: %(message)s')
logger = logging.getLogger("TrainCF")


class CollaborativeFilteringModel:
    """
    User-Based / Item-Based Collaborative Filtering model.
    Utilizes KNN-With-Means for structural user offset centering and ranking.
    """
    
    def __init__(self, k_neighbors: int = 40, sim_metric: str = "cosine", user_based: bool = True):
        self.k_neighbors = k_neighbors
        self.sim_metric = sim_metric
        self.user_based = user_based
        self.model = None
        self.trainset = None
        
        # Fallback fields inside fallback scenarios
        self.nan_mean = 3.5
        self.user_ratings_matrix = None
        self.user_means = {}

    def train_with_surprise(self, train_path: str) -> Dict[str, Any]:
        """Trains user-similarity weights using Surprise."""
        logger.info(f"Loading Surprise Dataset from: {train_path}")
        df = pd.read_csv(train_path)
        
        reader = Reader(rating_scale=(1.0, 5.0))
        # Surprise load needs columns exactly: userID, itemID, rating
        data = Dataset.load_from_df(df[['UserID', 'MovieID', 'Rating']], reader)
        
        self.trainset = data.build_full_trainset()
        
        sim_options = {
            'name': self.sim_metric,
            'user_based': self.user_based
        }
        
        logger.info(f"Initializing KNNWithMeans (K={self.k_neighbors}, Metric={self.sim_metric}, User-Based={self.user_based})")
        self.model = KNNWithMeans(k=self.k_neighbors, sim_options=sim_options, verbose=False)
        
        logger.info("Fitting Collaborative Filtering weights...")
        start_time = time.time()
        self.model.fit(self.trainset)
        elapsed = time.time() - start_time
        
        logger.info(f"Collaborative Filtering training complete in {elapsed:.4f} seconds.")
        return {"training_time_sec": elapsed}

    def train_fallback(self, train_path: str) -> Dict[str, Any]:
        """Robust mathematical fallback SVD/KNN simulation to ensure pipeline is always operational."""
        logger.info("Using lightweight optimized KNN fallback training pipeline...")
        start_time = time.time()
        
        df = pd.read_csv(train_path)
        self.nan_mean = float(df['Rating'].mean())
        
        # Build memory-efficient fast mapping caches
        user_groups = df.groupby('UserID')
        for uid, group in user_groups:
            self.user_means[int(uid)] = float(group['Rating'].mean())
            
        # Store ratings matrix as dictionary of dictionaries
        self.user_ratings_matrix = {}
        for row in df.itertuples(index=False):
            u, m, r = int(row.UserID), int(row.MovieID), float(row.Rating)
            if u not in self.user_ratings_matrix:
                self.user_ratings_matrix[u] = {}
            self.user_ratings_matrix[u][m] = r
            
        elapsed = time.time() - start_time
        logger.info(f"Optimized custom CF baseline mapped in {elapsed:.4f} seconds.")
        return {"training_time_sec": elapsed}

    def predict_rating(self, user_id: int, movie_id: int) -> float:
        """Predicts unseen rating for user_id on movie_id."""
        if SURPRISE_AVAILABLE and self.model is not None:
            try:
                pred = self.model.predict(uid=user_id, iid=movie_id)
                return float(pred.est)
            except Exception:
                pass
                
        # Custom prediction logic
        user_id = int(user_id)
        movie_id = int(movie_id)
        
        if self.user_ratings_matrix is None or user_id not in self.user_ratings_matrix:
            return self.nan_mean
            
        user_mean = self.user_means.get(user_id, self.nan_mean)
        
        # Simple weighted target-movie logic for user similarity neighbors
        similarities = []
        user_ratings_on_movie = []
        
        for other_uid, ratings in self.user_ratings_matrix.items():
            if other_uid == user_id or movie_id not in ratings:
                continue
                
            # Compute intersection cosine similarity
            common_movies = set(self.user_ratings_matrix[user_id].keys()).intersection(ratings.keys())
            if len(common_movies) < 2:
                continue
                
            # Standard Pearson-like correlation over mutual subsets
            u_vec = np.array([self.user_ratings_matrix[user_id][m] for m in common_movies])
            o_vec = np.array([ratings[m] for m in common_movies])
            
            u_centered = u_vec - self.user_means.get(user_id, self.nan_mean)
            o_centered = o_vec - self.user_means.get(other_uid, self.nan_mean)
            
            denom = (np.sqrt(np.sum(u_centered**2)) * np.sqrt(np.sum(o_centered**2)))
            if denom == 0:
                continue
                
            sim = np.sum(u_centered * o_centered) / denom
            if sim > 0:
                similarities.append(sim)
                user_ratings_on_movie.append(ratings[movie_id] - self.user_means.get(other_uid, self.nan_mean))
                
        if not similarities:
            return user_mean
            
        # Select Top-K neighbors
        sims = np.array(similarities)
        ratings_diff = np.array(user_ratings_on_movie)
        
        top_indices = np.argsort(sims)[-self.k_neighbors:]
        denom = np.sum(np.abs(sims[top_indices]))
        
        if denom == 0:
            return user_mean
            
        pred = user_mean + np.sum(sims[top_indices] * ratings_diff[top_indices]) / denom
        return float(np.clip(pred, 1.0, 5.0))


def run_training(processed_data_dir: str, models_dir: str) -> None:
    """Executes primary model fitting of KNN model."""
    os.makedirs(models_dir, exist_ok=True)
    train_path = os.path.join(processed_data_dir, "train.csv")
    
    if not os.path.exists(train_path):
        logger.error(f"Train set not found at {train_path}. Please execute Preprocessing first.")
        return
        
    cf_engine = CollaborativeFilteringModel()
    
    if SURPRISE_AVAILABLE:
        stats = cf_engine.train_with_surprise(train_path)
    else:
        stats = cf_engine.train_fallback(train_path)
        
    model_pickle_path = os.path.join(models_dir, "cf_model.pkl")
    logger.info(f"Persisting fitted Collaborative Filtering model states to {model_pickle_path}...")
    with open(model_pickle_path, 'wb') as f:
        pickle.dump(cf_engine, f)
        
    logger.info(f"Model successfully saved! Stats: {stats}")


if __name__ == "__main__":
    run_training("data/processed", "models")
