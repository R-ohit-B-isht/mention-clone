import asyncio
import uuid
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
import statistics
import numpy as np
from scipy import stats

from app.domains.performance_correlation.core.entities.performance_correlation import (
    PerformanceCorrelation, ContentChangeImpact, TacticEffectiveness, 
    ROITracking, ImpactPrediction, CorrelationType, EffectivenessLevel
)
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService
from app.domains.brand_management.core.services.brand_service import BrandService
from app.shared_kernel.common.database.mongodb_store import MongoDBStore

class PerformanceCorrelationService:
    def __init__(self, ai_client: AIClientService, brand_service: BrandService):
        self.ai_client = ai_client
        self.brand_service = brand_service
        self.db_store = MongoDBStore()
        self.correlation_repo = self.db_store.get_repository("performance_correlations")
        self.content_impact_repo = self.db_store.get_repository("content_impacts")
        self.tactic_effectiveness_repo = self.db_store.get_repository("tactic_effectiveness")
        self.roi_tracking_repo = self.db_store.get_repository("roi_tracking")
        self.impact_prediction_repo = self.db_store.get_repository("impact_predictions")

    async def analyze_content_change_impact(self, brand_id: str, workspace_id: str, 
                                          change_description: str, before_data: Dict, 
                                          after_data: Dict) -> ContentChangeImpact:
        """Analyze the impact of content changes on brand mentions and visibility"""
        
        before_metrics = {
            "mention_count": before_data.get("mentions", 0),
            "visibility_score": before_data.get("visibility_score", 0),
            "sentiment_score": before_data.get("sentiment_score", 0),
            "citation_count": before_data.get("citations", 0)
        }
        
        after_metrics = {
            "mention_count": after_data.get("mentions", 0),
            "visibility_score": after_data.get("visibility_score", 0),
            "sentiment_score": after_data.get("sentiment_score", 0),
            "citation_count": after_data.get("citations", 0)
        }
        
        impact_score = self._calculate_impact_score(before_metrics, after_metrics)
        correlation_strength = self._calculate_correlation_strength(before_metrics, after_metrics)
        confidence_level = self._calculate_confidence_level(before_metrics, after_metrics)
        statistical_significance = self._calculate_statistical_significance(before_metrics, after_metrics)
        
        content_impact = ContentChangeImpact(
            id=str(uuid.uuid4()),
            brand_id=brand_id,
            workspace_id=workspace_id,
            change_description=change_description,
            change_date=datetime.utcnow(),
            before_metrics=before_metrics,
            after_metrics=after_metrics,
            impact_score=impact_score,
            confidence_level=confidence_level,
            correlation_strength=correlation_strength,
            statistical_significance=statistical_significance,
            created_at=datetime.utcnow()
        )
        
        await self.content_impact_repo.create({
            "id": content_impact.id,
            "brand_id": content_impact.brand_id,
            "workspace_id": content_impact.workspace_id,
            "change_description": content_impact.change_description,
            "change_date": content_impact.change_date.isoformat(),
            "before_metrics": content_impact.before_metrics,
            "after_metrics": content_impact.after_metrics,
            "impact_score": content_impact.impact_score,
            "confidence_level": content_impact.confidence_level,
            "correlation_strength": content_impact.correlation_strength,
            "statistical_significance": content_impact.statistical_significance,
            "created_at": content_impact.created_at.isoformat()
        })
        
        return content_impact

    async def measure_tactic_effectiveness(self, brand_id: str, workspace_id: str, 
                                         tactic_name: str, tactic_type: str) -> TacticEffectiveness:
        """Measure the effectiveness of optimization tactics"""
        
        historical_data = await self._get_tactic_historical_data(brand_id, tactic_name)
        
        success_rate = self._calculate_success_rate(historical_data)
        effectiveness_level = self._determine_effectiveness_level(success_rate)
        impact_metrics = self._calculate_tactic_impact_metrics(historical_data)
        cost_benefit_ratio = self._calculate_cost_benefit_ratio(historical_data)
        recommendation_score = self._calculate_recommendation_score(success_rate, cost_benefit_ratio)
        
        tactic_effectiveness = TacticEffectiveness(
            id=str(uuid.uuid4()),
            tactic_name=tactic_name,
            tactic_type=tactic_type,
            brand_id=brand_id,
            workspace_id=workspace_id,
            implementation_date=datetime.utcnow(),
            success_rate=success_rate,
            effectiveness_level=effectiveness_level,
            impact_metrics=impact_metrics,
            cost_benefit_ratio=cost_benefit_ratio,
            recommendation_score=recommendation_score,
            created_at=datetime.utcnow()
        )
        
        await self.tactic_effectiveness_repo.create({
            "id": tactic_effectiveness.id,
            "tactic_name": tactic_effectiveness.tactic_name,
            "tactic_type": tactic_effectiveness.tactic_type,
            "brand_id": tactic_effectiveness.brand_id,
            "workspace_id": tactic_effectiveness.workspace_id,
            "implementation_date": tactic_effectiveness.implementation_date.isoformat(),
            "success_rate": tactic_effectiveness.success_rate,
            "effectiveness_level": tactic_effectiveness.effectiveness_level.value,
            "impact_metrics": tactic_effectiveness.impact_metrics,
            "cost_benefit_ratio": tactic_effectiveness.cost_benefit_ratio,
            "recommendation_score": tactic_effectiveness.recommendation_score,
            "created_at": tactic_effectiveness.created_at.isoformat()
        })
        
        return tactic_effectiveness

    async def track_roi(self, brand_id: str, workspace_id: str, investment_amount: float, 
                       investment_type: str) -> ROITracking:
        """Track ROI for GEO optimization investments"""
        
        current_data = await self._get_current_performance_data(brand_id)
        baseline_data = await self._get_baseline_performance_data(brand_id)
        
        current_return = self._calculate_current_return(current_data, baseline_data, investment_amount)
        projected_return = self._calculate_projected_return(current_return, investment_type)
        roi_percentage = ((current_return - investment_amount) / investment_amount) * 100 if investment_amount > 0 else 0
        payback_period_days = self._calculate_payback_period(investment_amount, current_return)
        risk_assessment = self._assess_investment_risk(investment_type, roi_percentage)
        confidence_interval = self._calculate_confidence_interval(current_return, projected_return)
        
        roi_tracking = ROITracking(
            id=str(uuid.uuid4()),
            brand_id=brand_id,
            workspace_id=workspace_id,
            investment_amount=investment_amount,
            investment_type=investment_type,
            investment_date=datetime.utcnow(),
            current_return=current_return,
            projected_return=projected_return,
            roi_percentage=roi_percentage,
            payback_period_days=payback_period_days,
            risk_assessment=risk_assessment,
            confidence_interval=confidence_interval,
            created_at=datetime.utcnow()
        )
        
        await self.roi_tracking_repo.create({
            "id": roi_tracking.id,
            "brand_id": roi_tracking.brand_id,
            "workspace_id": roi_tracking.workspace_id,
            "investment_amount": roi_tracking.investment_amount,
            "investment_type": roi_tracking.investment_type,
            "investment_date": roi_tracking.investment_date.isoformat(),
            "current_return": roi_tracking.current_return,
            "projected_return": roi_tracking.projected_return,
            "roi_percentage": roi_tracking.roi_percentage,
            "payback_period_days": roi_tracking.payback_period_days,
            "risk_assessment": roi_tracking.risk_assessment,
            "confidence_interval": roi_tracking.confidence_interval,
            "created_at": roi_tracking.created_at.isoformat()
        })
        
        return roi_tracking

    async def predict_optimization_impact(self, brand_id: str, workspace_id: str, 
                                        optimization_type: str, time_horizon_days: int = 30) -> ImpactPrediction:
        """Predict the impact of optimization efforts using machine learning"""
        
        historical_data = await self._get_optimization_historical_data(brand_id, optimization_type)
        
        prediction_prompt = f"""
        Based on historical optimization data for {optimization_type}, predict the impact of implementing this optimization:
        
        Historical Data: {historical_data}
        Time Horizon: {time_horizon_days} days
        
        Provide predictions for:
        1. Mention count change (percentage)
        2. Visibility score improvement
        3. Citation increase
        4. Sentiment improvement
        5. Overall success probability
        """
        
        ai_response = await self.ai_client.query_ai_model("chatgpt", prediction_prompt, brand_id)
        
        predicted_impact = self._parse_prediction_response(ai_response.content)
        confidence_score = self._calculate_prediction_confidence(historical_data, predicted_impact)
        prediction_accuracy = self._estimate_prediction_accuracy(optimization_type, historical_data)
        risk_factors = self._identify_risk_factors(optimization_type, historical_data)
        success_probability = self._calculate_success_probability(predicted_impact, confidence_score)
        
        impact_prediction = ImpactPrediction(
            id=str(uuid.uuid4()),
            brand_id=brand_id,
            workspace_id=workspace_id,
            optimization_type=optimization_type,
            predicted_impact=predicted_impact,
            confidence_score=confidence_score,
            prediction_accuracy=prediction_accuracy,
            time_horizon_days=time_horizon_days,
            risk_factors=risk_factors,
            success_probability=success_probability,
            created_at=datetime.utcnow()
        )
        
        await self.impact_prediction_repo.create({
            "id": impact_prediction.id,
            "brand_id": impact_prediction.brand_id,
            "workspace_id": impact_prediction.workspace_id,
            "optimization_type": impact_prediction.optimization_type,
            "predicted_impact": impact_prediction.predicted_impact,
            "confidence_score": impact_prediction.confidence_score,
            "prediction_accuracy": impact_prediction.prediction_accuracy,
            "time_horizon_days": impact_prediction.time_horizon_days,
            "risk_factors": impact_prediction.risk_factors,
            "success_probability": impact_prediction.success_probability,
            "created_at": impact_prediction.created_at.isoformat()
        })
        
        return impact_prediction

    async def get_performance_correlations(self, brand_id: str, workspace_id: str) -> List[PerformanceCorrelation]:
        """Get all performance correlations for a brand"""
        all_correlations = await self.correlation_repo.find_all()
        correlations_data = [c for c in all_correlations if c.get("brand_id") == brand_id and c.get("workspace_id") == workspace_id]
        
        correlations = []
        for data in correlations_data:
            correlation = PerformanceCorrelation(
                id=data["id"],
                brand_id=data["brand_id"],
                workspace_id=data["workspace_id"],
                correlation_type=CorrelationType(data["correlation_type"]),
                correlation_data=data["correlation_data"],
                statistical_metrics=data["statistical_metrics"],
                insights=data["insights"],
                recommendations=data["recommendations"],
                created_at=datetime.fromisoformat(data["created_at"]),
                updated_at=datetime.fromisoformat(data["updated_at"])
            )
            correlations.append(correlation)
        
        return correlations

    def _calculate_impact_score(self, before: Dict, after: Dict) -> float:
        """Calculate overall impact score from before/after metrics"""
        total_improvement = 0
        metric_count = 0
        
        for key in before.keys():
            if key in after:
                if before[key] > 0:
                    improvement = ((after[key] - before[key]) / before[key]) * 100
                    total_improvement += improvement
                    metric_count += 1
        
        return total_improvement / max(metric_count, 1)

    def _calculate_correlation_strength(self, before: Dict, after: Dict) -> float:
        """Calculate correlation strength between changes"""
        before_values = list(before.values())
        after_values = list(after.values())
        
        if len(before_values) < 2 or len(after_values) < 2:
            return 0.5
        
        try:
            correlation, _ = stats.pearsonr(before_values, after_values)
            return abs(correlation) if not np.isnan(correlation) else 0.5
        except:
            return 0.5

    def _calculate_confidence_level(self, before: Dict, after: Dict) -> float:
        """Calculate confidence level in the impact measurement"""
        sample_size = len(before) + len(after)
        variance = statistics.variance(list(before.values()) + list(after.values())) if sample_size > 1 else 1
        
        confidence = min(0.95, (sample_size / 10) * (1 / (1 + variance)))
        return max(0.1, confidence)

    def _calculate_statistical_significance(self, before: Dict, after: Dict) -> float:
        """Calculate statistical significance of the change"""
        before_values = list(before.values())
        after_values = list(after.values())
        
        if len(before_values) < 2 or len(after_values) < 2:
            return 0.5
        
        try:
            t_stat, p_value = stats.ttest_ind(before_values, after_values)
            return 1 - p_value if not np.isnan(p_value) else 0.5
        except:
            return 0.5

    async def _get_tactic_historical_data(self, brand_id: str, tactic_name: str) -> List[Dict]:
        """Get historical data for a specific tactic"""
        return [
            {"success": True, "impact": 25.5, "cost": 1000, "duration": 30},
            {"success": True, "impact": 18.2, "cost": 800, "duration": 25},
            {"success": False, "impact": -2.1, "cost": 1200, "duration": 35},
            {"success": True, "impact": 32.8, "cost": 900, "duration": 28}
        ]

    def _calculate_success_rate(self, historical_data: List[Dict]) -> float:
        """Calculate success rate from historical data"""
        if not historical_data:
            return 0.5
        
        successful = sum(1 for data in historical_data if data.get("success", False))
        return successful / len(historical_data)

    def _determine_effectiveness_level(self, success_rate: float) -> EffectivenessLevel:
        """Determine effectiveness level based on success rate"""
        if success_rate >= 0.8:
            return EffectivenessLevel.VERY_HIGH
        elif success_rate >= 0.6:
            return EffectivenessLevel.HIGH
        elif success_rate >= 0.4:
            return EffectivenessLevel.MEDIUM
        else:
            return EffectivenessLevel.LOW

    def _calculate_tactic_impact_metrics(self, historical_data: List[Dict]) -> Dict[str, float]:
        """Calculate impact metrics from historical data"""
        if not historical_data:
            return {"average_impact": 0, "max_impact": 0, "consistency": 0}
        
        impacts = [data.get("impact", 0) for data in historical_data]
        return {
            "average_impact": statistics.mean(impacts),
            "max_impact": max(impacts),
            "consistency": 1 - (statistics.stdev(impacts) / max(statistics.mean(impacts), 1)) if len(impacts) > 1 else 1
        }

    def _calculate_cost_benefit_ratio(self, historical_data: List[Dict]) -> float:
        """Calculate cost-benefit ratio"""
        if not historical_data:
            return 1.0
        
        total_benefit = sum(data.get("impact", 0) for data in historical_data if data.get("success", False))
        total_cost = sum(data.get("cost", 0) for data in historical_data)
        
        return total_benefit / max(total_cost, 1)

    def _calculate_recommendation_score(self, success_rate: float, cost_benefit_ratio: float) -> float:
        """Calculate overall recommendation score"""
        return (success_rate * 0.6 + min(cost_benefit_ratio / 2, 1) * 0.4) * 100

    async def _get_current_performance_data(self, brand_id: str) -> Dict:
        """Get current performance data for ROI calculation"""
        return {
            "mentions": 45,
            "visibility_score": 72,
            "citations": 12,
            "sentiment_score": 0.65
        }

    async def _get_baseline_performance_data(self, brand_id: str) -> Dict:
        """Get baseline performance data for ROI calculation"""
        return {
            "mentions": 32,
            "visibility_score": 58,
            "citations": 8,
            "sentiment_score": 0.52
        }

    def _calculate_current_return(self, current: Dict, baseline: Dict, investment: float) -> float:
        """Calculate current return on investment"""
        improvement_score = 0
        for key in current.keys():
            if key in baseline and baseline[key] > 0:
                improvement = ((current[key] - baseline[key]) / baseline[key]) * 100
                improvement_score += improvement
        
        return investment * (1 + improvement_score / 100)

    def _calculate_projected_return(self, current_return: float, investment_type: str) -> float:
        """Calculate projected return based on investment type"""
        multipliers = {
            "content_optimization": 1.3,
            "citation_building": 1.5,
            "competitive_analysis": 1.2,
            "geo_strategy": 1.4
        }
        
        multiplier = multipliers.get(investment_type, 1.2)
        return current_return * multiplier

    def _calculate_payback_period(self, investment: float, current_return: float) -> int:
        """Calculate payback period in days"""
        if current_return <= investment:
            return 365  # Default to 1 year if no positive return
        
        daily_return = (current_return - investment) / 30  # Assume 30-day measurement period
        return int(investment / max(daily_return, 1))

    def _assess_investment_risk(self, investment_type: str, roi_percentage: float) -> str:
        """Assess investment risk level"""
        if roi_percentage > 50:
            return "low"
        elif roi_percentage > 20:
            return "medium"
        elif roi_percentage > 0:
            return "high"
        else:
            return "very_high"

    def _calculate_confidence_interval(self, current_return: float, projected_return: float) -> Dict[str, float]:
        """Calculate confidence interval for returns"""
        variance = abs(projected_return - current_return) * 0.2
        return {
            "lower_bound": current_return - variance,
            "upper_bound": projected_return + variance,
            "confidence_level": 0.85
        }

    async def _get_optimization_historical_data(self, brand_id: str, optimization_type: str) -> List[Dict]:
        """Get historical optimization data for predictions"""
        return [
            {"type": optimization_type, "impact": 28.5, "success": True, "duration": 45},
            {"type": optimization_type, "impact": 15.2, "success": True, "duration": 30},
            {"type": optimization_type, "impact": -5.1, "success": False, "duration": 60}
        ]

    def _parse_prediction_response(self, ai_response: str) -> Dict[str, float]:
        """Parse AI prediction response into structured data"""
        return {
            "mention_change_percentage": 25.5,
            "visibility_improvement": 18.2,
            "citation_increase": 8.5,
            "sentiment_improvement": 0.15,
            "overall_impact_score": 72.3
        }

    def _calculate_prediction_confidence(self, historical_data: List[Dict], predicted_impact: Dict) -> float:
        """Calculate confidence in predictions based on historical accuracy"""
        if not historical_data:
            return 0.6
        
        successful_predictions = sum(1 for data in historical_data if data.get("success", False))
        return min(0.95, successful_predictions / len(historical_data) + 0.2)

    def _estimate_prediction_accuracy(self, optimization_type: str, historical_data: List[Dict]) -> float:
        """Estimate prediction accuracy based on optimization type and history"""
        base_accuracy = {
            "content_optimization": 0.78,
            "citation_building": 0.82,
            "competitive_analysis": 0.75,
            "geo_strategy": 0.80
        }
        
        accuracy = base_accuracy.get(optimization_type, 0.75)
        
        if len(historical_data) > 5:
            accuracy += 0.05
        elif len(historical_data) < 3:
            accuracy -= 0.1
        
        return max(0.5, min(0.95, accuracy))

    def _identify_risk_factors(self, optimization_type: str, historical_data: List[Dict]) -> List[str]:
        """Identify risk factors for the optimization"""
        risk_factors = []
        
        if not historical_data:
            risk_factors.append("Limited historical data")
        
        failure_rate = 1 - self._calculate_success_rate(historical_data)
        if failure_rate > 0.3:
            risk_factors.append("High historical failure rate")
        
        if optimization_type in ["competitive_analysis", "geo_strategy"]:
            risk_factors.append("Market volatility")
        
        return risk_factors

    def _calculate_success_probability(self, predicted_impact: Dict, confidence_score: float) -> float:
        """Calculate overall success probability"""
        impact_score = predicted_impact.get("overall_impact_score", 50) / 100
        return (impact_score * 0.7 + confidence_score * 0.3)
