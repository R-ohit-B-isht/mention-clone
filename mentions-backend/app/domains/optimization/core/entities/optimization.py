from dataclasses import dataclass
from datetime import datetime
from typing import List, Dict, Any, Optional

@dataclass
class OptimizationAnalysis:
    id: str
    brand_id: str
    workspace_id: str
    analysis_date: str
    total_recommendations: int
    high_priority_count: int
    medium_priority_count: int
    low_priority_count: int
    recommendations: List[Dict[str, Any]]
    overall_optimization_score: float
    quick_wins: List[Dict[str, Any]]
    long_term_opportunities: List[Dict[str, Any]]
    estimated_visibility_increase: float
    next_analysis_date: str
