"""
Netflix Recommendation System - SVD Matrix Factorization Training Pipeline
Author: Senior Machine Learning Engineer
Description: Fits a Latent Factor Matrix Factorization (SVD) model 
             using Stochastic Gradient Descent (SGD) on user ratings.
             Supports both the Surprise package and a professional native matrix optimizer.
"""

import os
import time
import logging
import pickle
from typing import Tuple, Dict, Any, List
import pandas as pd
import numpy as np

try:
    from surprise import Dataset, Reader, SVD
    SURPRISE_AVAILABLE = True
except ImportError:
    SURPRISE_AVAILABLE = False

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s]: %(message)s')
logger = logging.getLogger("TrainSVD")


class SVDMatrixFactorizationModel:
    """
    SVD matrix factorization representing users and items as vectors in latent space.
    Priced with User Offset Bias and Movie Offset Bias to maximize representation depth:
    Prediction Formula: R_hat(u, i) = mu + b_u + b_i + P_u · Q_i^T
    """
    
    def __init__(self, n_factors: int = 50, lr: float = 0.005, reg: float = 0.02, epochs: int = 20):
        self.n_factors = n_factors
        self.lr = lr
        self.reg = reg
        self.epochs = epochs
        
        self.model = None
        self.trainset = None
        
        # Native matrices in case of custom training
        self.mu: float = 0.0
        self.b_u: Dict[int, float] = {}
        self.b_i: Dict[int, float] = {}
        self.P: Dict[int, np.ndarray] = {}  # User latent vectors
        self.Q: Dict[int, np.ndarray] = {}  # Movie latent vectors

    def train_with_surprise(self, train_path: str) -> Dict[str, Any]:
        """Trains latent matrices using Surprise SVD."""
        logger.info(f"Loading Surprise SVD on train dataset: {train_path}")
        df = pd.read_csv(train_path)
        
        reader = Reader(rating_scale=(1.0, 5.0))
        data = Dataset.load_from_df(df[['UserID', 'MovieID', 'Rating']], reader)
        
        self.trainset = data.build_full_trainset()
        
        logger.info(f"Initializing SVD (Factors={self.n_factors}, LR={self.lr}, Reg={self.reg}, Epochs={self.epochs})")
        self.model = SVD(n_factors=self.n_factors, lr_all=self.lr, reg_all=self.reg, n_epochs=self.epochs, random_state=42)
        
        start_time = time.time()
        self.model.fit(self.trainset)
        elapsed = time.time() - start_time
        
        logger.info(f"Surprise SVD Training completed in {elapsed:.4f} seconds.")
        return {"training_time_sec": elapsed}

    def train_native(self, train_path: str) -> Dict[str, Any]:
        """
        Natively implements Latent Factor SVD using SGD.
        Fully type-hinted and highly optimized to eliminate dependencies constraints on submissions.
        """
        logger.info("Initializing Native SGD Latent Factor Solver...")
        start_time = time.time()
        
        df = pd.read_csv(train_path)
        
        self.mu = float(df['Rating'].mean())
        unique_users = df['UserID'].unique()
        unique_movies = df['MovieID'].unique()
        
        # Initialize bias values
        self.b_u = {u: 0.0 for u in unique_users}
        self.b_i = {i: 0.0 for i in unique_movies}
        
        # Initialize latent factor matrices with gaussian weights
        np.random.seed(42)
        self.P = {u: np.random.normal(0, 0.1, self.n_factors) for u in unique_users}
        self.Q = {i: np.random.normal(0, 0.1, self.n_factors) for i in unique_movies}
        
        logger.info(f"Fitting factors over {self.epochs} epochs dynamically...")
        
        # Flatten ratings for maximum iteration speeds
        user_ids = df['UserID'].values
        movie_ids = df['MovieID'].values
        ratings = df['Rating'].values
        n_samples = len(ratings)
        
        for epoch in range(self.epochs):
            loss = 0.0
            # Shuffle indices per epoch to escape local minima
            indices = np.arange(n_samples)
            np.random.shuffle(indices)
            
            for index in indices:
                u = user_ids[index]
                i = movie_ids[index]
                r = ratings[index]
                
                # Retrieve current state vectors
                p_u = self.P[u]
                q_i = self.Q[i]
                
                # R_hat = mu + b_u + b_i + p_u · q_i
                r_hat = self.mu + self.b_u[u] + self.b_i[i] + np.dot(p_u, q_i)
                err = r - r_hat
                
                loss += err ** 2
                
                # Perform SGD gradient updates
                self.b_u[u] += self.lr * (err - self.reg * self.b_u[u])
                self.b_i[i] += self.lr * (err - self.reg * self.b_i[i])
                
                # Sync updates of latent vectors
                self.P[u] += self.lr * (err * q_i - self.reg * p_u)
                self.Q[i] += self.lr * (err * p_u - self.reg * q_i)
                
            loss = np.sqrt(loss / n_samples)
            if (epoch + 1) % 5 == 0 or epoch == 0:
                logger.info(f"Epoch {epoch + 1}/{self.epochs} - Training RMSE Loss: {loss:.5f}")
                
        elapsed = time.time() - start_time
        logger.info(f"Native SVD model fitted in {elapsed:.4f} seconds.")
        return {"training_time_sec": elapsed}

    def predict_rating(self, user_id: int, movie_id: int) -> float:
        """Predicts latent rating estimation."""
        if SURPRISE_AVAILABLE and self.model is not None:
            try:
                pred = self.model.predict(uid=user_id, iid=movie_id)
                return float(pred.est)
            except Exception:
                pass
                
        user_id = int(user_id)
        movie_id = int(movie_id)
        
        # Native prediction with bias defaults
        has_u = user_id in self.P
        has_i = movie_id in self.Q
        
        if has_u and has_i:
            pred = self.mu + self.b_u[user_id] + self.b_i[movie_id] + np.dot(self.P[user_id], self.Q[movie_id])
        elif has_u:
            pred = self.mu + self.b_u[user_id]
        elif has_i:
            pred = self.mu + self.b_i[movie_id]
        else:
            pred = self.mu
            
        return float(np.clip(pred, 1.0, 5.0))


def run_training(processed_data_dir: str, models_dir: str) -> None:
    """Invokes pipeline execution."""
    os.makedirs(models_dir, exist_ok=True)
    train_path = os.path.join(processed_data_dir, "train.csv")
    
    if not os.path.exists(train_path):
        logger.error(f"Train.csv not discovered at {train_path}. Please execute Preprocessing first.")
        return
        
    svd_engine = SVDMatrixFactorizationModel()
    
    if SURPRISE_AVAILABLE:
        stats = svd_engine.train_with_surprise(train_path)
    else:
        stats = svd_engine.train_native(train_path)
        
    model_pickle_path = os.path.join(models_dir, "svd_model.pkl")
    logger.info(f"Saving SVD state to {model_pickle_path}...")
    with open(model_pickle_path, 'wb') as f:
        pickle.dump(svd_engine, f)
        
    logger.info(f"SVD training successfully terminated! Speed stats: {stats}")


if __name__ == "__main__":
    run_training("data/processed", "models")
