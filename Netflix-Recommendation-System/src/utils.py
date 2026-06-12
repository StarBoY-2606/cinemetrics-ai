"""
Netflix Recommendation System - Administrative Utilities
Author: Senior Machine Learning Engineer
Description: Provides supportive helpers for caching results, checking platform
             directories, setting up logs, and evaluating numerical matrices.
"""

import os
import sys
import json
import logging
from typing import Dict, Any, Optional

def setup_logger(name: str, log_file: Optional[str] = None, level: int = logging.INFO) -> logging.Logger:
    """Configures centralized execution loggers."""
    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    # Avoid duplicate handlers
    if logger.handlers:
        return logger
        
    formatter = logging.Formatter('%(asctime)s [%(levelname)s] %(name)s: %(message)s')
    
    # Console output handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)
    
    # File write handler (useful for persist trace)
    if log_file:
        os.makedirs(os.path.dirname(log_file), exist_ok=True)
        file_handler = logging.FileHandler(log_file, encoding='utf-8')
        file_handler.setFormatter(formatter)
        logger.addHandler(file_handler)
        
    return logger


class ConfigManager:
    """
    Manages structured hyperparameter JSON profiles to guarantee reproducibility.
    """
    @staticmethod
    def load_or_create_config(config_path: str) -> Dict[str, Any]:
        if os.path.exists(config_path):
            with open(config_path, 'r') as f:
                return json.load(f)
                
        # Base production hyperparameters
        default_config = {
            "preprocessor": {
                "min_user_ratings": 30,
                "min_movie_ratings": 50,
                "test_size": 0.2,
                "max_rows_to_parse": 5000000
            },
            "svd": {
                "n_factors": 50,
                "learning_rate": 0.005,
                "regularization": 0.02,
                "epochs": 20
            },
            "collaborative_filtering": {
                "k_neighbors": 40,
                "similarity_metric": "cosine",
                "user_based": True
            }
        }
        
        os.makedirs(os.path.dirname(config_path), exist_ok=True)
        with open(config_path, 'w') as f:
            json.dump(default_config, f, indent=4)
            
        return default_config
