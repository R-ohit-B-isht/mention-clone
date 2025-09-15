import asyncio
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from ..entities.share_of_voice import (
    ShareOfVoiceMetrics, ShareOfVoiceAnalysis, CompetitorShareData, 
    TimeFrame, MentionContext
)
from ....ai_monitoring.core.services.ai_client_service import AIClientService
from ....brand_management.core.services.brand_service import BrandService
from ....competitive_analysis.core.services.competitive_analysis_service import CompetitiveAnalysisService
from .....shared_kernel.common.database.mongodb_store import MongoDBStore

class ShareOfVoiceService:
    def __init__(self, ai_client_service: AIClientService, brand_service: BrandService, competitive_analysis_service: CompetitiveAnalysisService):
        self.ai_client = ai_client_service
        self.brand_service = brand_service
        self.competitive_analysis_service = competitive_analysis_service
        self.db_store = MongoDBStore()
        self.metrics_collection = "share_of_voice_metrics"
        self.analysis_collection = "share_of_voice_analyses"

    async def get_share_of_voice_metrics(self, brand_id: str, workspace_id: str, timeframe: TimeFrame) -> Optional[ShareOfVoiceMetrics]:
        """Get existing share of voice metrics from database"""
        try:
            query = {"brand_id": brand_id, "workspace_id": workspace_id, "timeframe": timeframe.value}
            result = await self.db_store.find_one(self.metrics_collection, query, sort=[("calculated_at", -1)])
            
            if result:
                return self._convert_db_to_metrics(result)
            return None
        except Exception as e:
            print(f"Error retrieving share of voice metrics: {e}")
            return None

    async def calculate_share_of_voice(self, brand_id: str, workspace_id: str, timeframe: TimeFrame, force_refresh: bool = False) -> ShareOfVoiceMetrics:
        """Calculate share of voice metrics for a brand within specified timeframe"""
        
        if not force_refresh:
            existing_metrics = await self.get_share_of_voice_metrics(brand_id, workspace_id, timeframe)
            if existing_metrics:
                time_diff = datetime.utcnow() - existing_metrics.calculated_at
                if time_diff.total_seconds() < 1800:  # Use cached if less than 30 minutes old
                    return existing_metrics
        
        try:
            brand = await self.brand_service.get_brand(brand_id)
        except Exception:
            brand = None
        
        if not brand:
            brand = type('Brand', (), {
                'id': brand_id,
                'name': brand_id.replace('-', ' ').title(),
                'workspace_id': workspace_id
            })()

        competitors = await self.competitive_analysis_service.get_competitors_for_brand(brand_id)
        
        all_mentions = await self.db_store.find_all_documents('mentions')
        
        brand_mentions_count = 0
        competitor_mentions = {}
        
        for mention in all_mentions:
            if not mention or not mention.get('brand_id'):
                continue
                
            if mention.get('brand_id') == brand_id:
                brand_mentions_count += 1
            
            for competitor in competitors:
                if isinstance(competitor, str):
                    comp_name = competitor
                    comp_id = competitor  # Use name as ID for string competitors
                else:
                    comp_name = competitor.name
                    comp_id = competitor.id
                
                mention_context = mention.get('context', '').lower()
                if comp_name.lower() in mention_context:
                    if comp_name not in competitor_mentions:
                        competitor_mentions[comp_name] = 0
                    competitor_mentions[comp_name] += 1
        
        total_mentions = brand_mentions_count + sum(competitor_mentions.values())
        share_percentage = (brand_mentions_count / total_mentions * 100) if total_mentions > 0 else 0
        
        context_breakdown = {
            MentionContext.POSITIVE: 0,
            MentionContext.NEGATIVE: 0,
            MentionContext.NEUTRAL: 0,
            MentionContext.COMPARISON: 0,
            MentionContext.RECOMMENDATION: 0
        }
        
        for mention in all_mentions:
            if mention and mention.get('brand_id') == brand_id:
                sentiment = mention.get('sentiment', 'neutral')
                context = mention.get('context', '')
                
                if sentiment == 'positive':
                    context_breakdown[MentionContext.POSITIVE] += 1
                elif sentiment == 'negative':
                    context_breakdown[MentionContext.NEGATIVE] += 1
                else:
                    context_breakdown[MentionContext.NEUTRAL] += 1
                
                if 'compar' in context.lower() or 'vs' in context.lower():
                    context_breakdown[MentionContext.COMPARISON] += 1
                if 'recommend' in context.lower() or 'suggest' in context.lower():
                    context_breakdown[MentionContext.RECOMMENDATION] += 1
        
        positive_ratio = context_breakdown[MentionContext.POSITIVE] / max(brand_mentions_count, 1)
        visibility_score = min(100, (brand_mentions_count * 10) + (positive_ratio * 20))
        
        trending_topics = []
        for mention in all_mentions:
            if mention and mention.get('brand_id') == brand_id:
                context = mention.get('context', '')
                if len(context) > 50:
                    words = context.split()[:10]
                    topic = ' '.join(words) + '...'
                    if topic not in trending_topics and len(trending_topics) < 5:
                        trending_topics.append(topic)
        
        ai_model_breakdown = {'ChatGPT': brand_mentions_count}
        
        competitor_shares = [(name, count) for name, count in competitor_mentions.items()]
        competitor_shares.sort(key=lambda x: x[1], reverse=True)
        
        market_position = 1
        for i, (_, count) in enumerate(competitor_shares):
            if brand_mentions_count > count:
                market_position = i + 1
                break
        else:
            market_position = len(competitor_shares) + 1

        metrics = ShareOfVoiceMetrics(
            brand_id=brand_id,
            workspace_id=workspace_id,
            timeframe=timeframe,
            total_mentions=total_mentions,
            brand_mentions=brand_mentions_count,
            competitor_mentions=competitor_mentions,
            share_percentage=share_percentage,
            market_position=market_position,
            visibility_score=visibility_score,
            context_breakdown=context_breakdown,
            trending_topics=trending_topics,
            ai_model_breakdown=ai_model_breakdown,
            calculated_at=datetime.utcnow(),
            confidence_score=0.85
        )
        
        await self._save_metrics_to_db(metrics)
        
        return metrics

    async def generate_share_of_voice_analysis(self, brand_id: str, workspace_id: str, timeframe: TimeFrame) -> ShareOfVoiceAnalysis:
        """Generate comprehensive share of voice analysis with insights and recommendations"""
        
        metrics = await self.calculate_share_of_voice(brand_id, workspace_id, timeframe)
        
        historical_metrics = await self._get_historical_metrics(brand_id, workspace_id, timeframe)
        
        competitor_data = []
        for comp_name, mention_count in metrics.competitor_mentions.items():
            comp_share = (mention_count / metrics.total_mentions * 100) if metrics.total_mentions > 0 else 0
            growth_rate = await self._calculate_growth_rate(comp_name, historical_metrics)
            key_topics = await self._get_competitor_key_topics(comp_name)
            sentiment_score = await self._calculate_competitor_sentiment(comp_name)
            
            competitor_data.append(CompetitorShareData(
                competitor_name=comp_name,
                competitor_id=f"comp_{comp_name.lower().replace(' ', '_')}",
                mention_count=mention_count,
                share_percentage=comp_share,
                growth_rate=growth_rate,
                key_topics=key_topics,
                sentiment_score=sentiment_score
            ))

        insights = await self._generate_insights(metrics, competitor_data, historical_metrics)
        growth_opportunities = await self._identify_growth_opportunities(metrics, competitor_data)
        threat_analysis = await self._analyze_threats(metrics, competitor_data)
        recommended_actions = await self._generate_recommendations(metrics, competitor_data, insights)

        return ShareOfVoiceAnalysis(
            id=f"sov_analysis_{brand_id}_{int(datetime.utcnow().timestamp())}",
            brand_id=brand_id,
            workspace_id=workspace_id,
            timeframe=timeframe,
            analysis_date=datetime.utcnow(),
            total_market_mentions=metrics.total_mentions,
            brand_share_percentage=metrics.share_percentage,
            market_position=metrics.market_position,
            competitor_data=competitor_data,
            key_insights=insights,
            growth_opportunities=growth_opportunities,
            threat_analysis=threat_analysis,
            recommended_actions=recommended_actions,
            confidence_score=metrics.confidence_score
        )

    async def _query_ai_models_for_mentions(self, brand_name: str, start_date: datetime, end_date: datetime) -> List[Dict]:
        """Query multiple AI models for brand mentions within date range"""
        
        query_prompts = [
            f"What do you know about {brand_name}? Please provide detailed information.",
            f"Compare {brand_name} with its main competitors in the market.",
            f"What are the latest developments and news about {brand_name}?",
            f"How does {brand_name} perform in its industry?",
            f"What are the strengths and weaknesses of {brand_name}?"
        ]
        
        all_mentions = []
        
        for prompt in query_prompts:
            try:
                chatgpt_response = await self.ai_client.query_model_by_name("chatgpt", prompt)
                if chatgpt_response and brand_name.lower() in chatgpt_response.lower():
                    all_mentions.append({
                        'model': 'ChatGPT',
                        'response': chatgpt_response,
                        'prompt': prompt,
                        'timestamp': datetime.utcnow(),
                        'contains_brand': True
                    })

                claude_response = await self.ai_client.query_model_by_name("claude", prompt)
                if claude_response and brand_name.lower() in claude_response.lower():
                    all_mentions.append({
                        'model': 'Claude',
                        'response': claude_response,
                        'prompt': prompt,
                        'timestamp': datetime.utcnow(),
                        'contains_brand': True
                    })

                gemini_response = await self.ai_client.query_model_by_name("gemini", prompt)
                if gemini_response and brand_name.lower() in gemini_response.lower():
                    all_mentions.append({
                        'model': 'Gemini',
                        'response': gemini_response,
                        'prompt': prompt,
                        'timestamp': datetime.utcnow(),
                        'contains_brand': True
                    })

                perplexity_response = await self.ai_client.query_model_by_name("perplexity", prompt)
                if perplexity_response and brand_name.lower() in perplexity_response.lower():
                    all_mentions.append({
                        'model': 'Perplexity',
                        'response': perplexity_response,
                        'prompt': prompt,
                        'timestamp': datetime.utcnow(),
                        'contains_brand': True
                    })

                await asyncio.sleep(0.5)

            except Exception as e:
                print(f"Error querying AI models for {brand_name}: {e}")
                continue

        return all_mentions

    async def _analyze_mention_contexts(self, mentions: List[Dict]) -> Dict[MentionContext, int]:
        """Analyze the context of brand mentions using AI"""
        
        context_counts = {context: 0 for context in MentionContext}
        
        for mention in mentions:
            try:
                analysis_prompt = f"""
                Analyze the following text and determine the context in which the brand is mentioned.
                Classify as one of: positive, negative, neutral, comparison, recommendation
                
                Text: {mention['response'][:500]}...
                
                Respond with just the classification word.
                """
                
                context_response = await self.ai_client.query_model_by_name("chatgpt", analysis_prompt)
                
                if context_response:
                    context_lower = context_response.lower().strip()
                    if 'positive' in context_lower:
                        context_counts[MentionContext.POSITIVE] += 1
                    elif 'negative' in context_lower:
                        context_counts[MentionContext.NEGATIVE] += 1
                    elif 'comparison' in context_lower:
                        context_counts[MentionContext.COMPARISON] += 1
                    elif 'recommendation' in context_lower:
                        context_counts[MentionContext.RECOMMENDATION] += 1
                    else:
                        context_counts[MentionContext.NEUTRAL] += 1
                else:
                    context_counts[MentionContext.NEUTRAL] += 1
                    
            except Exception as e:
                print(f"Error analyzing mention context: {e}")
                context_counts[MentionContext.NEUTRAL] += 1

        return context_counts

    async def _calculate_visibility_score(self, mentions: List[Dict]) -> float:
        """Calculate visibility score based on AI model authority and mention quality"""
        
        model_weights = {
            'ChatGPT': 0.3,
            'Claude': 0.25,
            'Gemini': 0.25,
            'Perplexity': 0.2
        }
        
        total_score = 0
        total_weight = 0
        
        for mention in mentions:
            model = mention.get('model', 'Unknown')
            weight = model_weights.get(model, 0.1)
            
            response_length = len(mention.get('response', ''))
            quality_score = min(response_length / 1000, 1.0)  # Normalize to 0-1
            
            total_score += weight * quality_score
            total_weight += weight
        
        return (total_score / total_weight * 100) if total_weight > 0 else 0

    async def _extract_trending_topics(self, mentions: List[Dict]) -> List[str]:
        """Extract trending topics from brand mentions using AI"""
        
        combined_text = " ".join([mention.get('response', '')[:200] for mention in mentions])
        
        if not combined_text.strip():
            return []
        
        try:
            topics_prompt = f"""
            Analyze the following text and extract the top 5 trending topics or themes.
            Return only the topics as a comma-separated list.
            
            Text: {combined_text[:2000]}...
            """
            
            topics_response = await self.ai_client.query_model_by_name("chatgpt", topics_prompt)
            
            if topics_response:
                topics = [topic.strip() for topic in topics_response.split(',')]
                return topics[:5]  # Return top 5 topics
            
        except Exception as e:
            print(f"Error extracting trending topics: {e}")
        
        return []

    def _get_ai_model_breakdown(self, mentions: List[Dict]) -> Dict[str, int]:
        """Get breakdown of mentions by AI model"""
        
        breakdown = {}
        for mention in mentions:
            model = mention.get('model', 'Unknown')
            breakdown[model] = breakdown.get(model, 0) + 1
        
        return breakdown

    async def _get_historical_metrics(self, brand_id: str, workspace_id: str, timeframe: TimeFrame) -> List[ShareOfVoiceMetrics]:
        """Get historical share of voice metrics for trend analysis"""
        return []

    async def _calculate_growth_rate(self, competitor_name: str, historical_metrics: List[ShareOfVoiceMetrics]) -> float:
        """Calculate growth rate for competitor based on historical data"""
        return 0.0

    async def _get_competitor_key_topics(self, competitor_name: str) -> List[str]:
        """Get key topics associated with competitor"""
        try:
            topics_prompt = f"What are the main topics and themes associated with {competitor_name}? List top 3 topics."
            response = await self.ai_client.query_model_by_name("chatgpt", topics_prompt)
            
            if response:
                topics = [topic.strip() for topic in response.split(',')]
                return topics[:3]
        except Exception as e:
            print(f"Error getting competitor topics: {e}")
        
        return []

    async def _calculate_competitor_sentiment(self, competitor_name: str) -> float:
        """Calculate sentiment score for competitor"""
        try:
            sentiment_prompt = f"What is the general sentiment towards {competitor_name}? Rate from -1 (very negative) to 1 (very positive)."
            response = await self.ai_client.query_model_by_name("chatgpt", sentiment_prompt)
            
            if response:
                import re
                numbers = re.findall(r'-?\d+\.?\d*', response)
                if numbers:
                    return float(numbers[0])
        except Exception as e:
            print(f"Error calculating competitor sentiment: {e}")
        
        return 0.0

    async def _generate_insights(self, metrics: ShareOfVoiceMetrics, competitor_data: List[CompetitorShareData], historical_metrics: List[ShareOfVoiceMetrics]) -> List[str]:
        """Generate AI-powered insights about share of voice performance"""
        
        insights_prompt = f"""
        Analyze the following share of voice data and provide 3-5 key insights:
        
        Brand Share: {metrics.share_percentage:.1f}%
        Market Position: #{metrics.market_position}
        Total Mentions: {metrics.total_mentions}
        Visibility Score: {metrics.visibility_score:.1f}
        
        Competitor Performance:
        {chr(10).join([f"- {comp.competitor_name}: {comp.share_percentage:.1f}% ({comp.mention_count} mentions)" for comp in competitor_data[:5]])}
        
        Provide actionable insights about market position, competitive landscape, and performance trends.
        """
        
        try:
            insights_response = await self.ai_client.query_model_by_name("chatgpt", insights_prompt)
            if insights_response:
                insights = [insight.strip() for insight in insights_response.split('\n') if insight.strip() and not insight.strip().startswith('-')]
                return insights[:5]
        except Exception as e:
            print(f"Error generating insights: {e}")
        
        return ["Share of voice analysis completed", "Market position data available", "Competitive landscape mapped"]

    async def _identify_growth_opportunities(self, metrics: ShareOfVoiceMetrics, competitor_data: List[CompetitorShareData]) -> List[str]:
        """Identify growth opportunities based on share of voice analysis"""
        
        opportunities_prompt = f"""
        Based on this share of voice analysis, identify 3-5 growth opportunities:
        
        Current Brand Share: {metrics.share_percentage:.1f}%
        Market Position: #{metrics.market_position}
        
        Top Competitors:
        {chr(10).join([f"- {comp.competitor_name}: {comp.share_percentage:.1f}%" for comp in competitor_data[:3]])}
        
        Trending Topics: {', '.join(metrics.trending_topics)}
        
        Focus on actionable opportunities to increase share of voice.
        """
        
        try:
            opportunities_response = await self.ai_client.query_model_by_name("chatgpt", opportunities_prompt)
            if opportunities_response:
                opportunities = [opp.strip() for opp in opportunities_response.split('\n') if opp.strip() and not opp.strip().startswith('-')]
                return opportunities[:5]
        except Exception as e:
            print(f"Error identifying growth opportunities: {e}")
        
        return ["Increase content marketing efforts", "Target competitor keywords", "Improve brand visibility"]

    async def _analyze_threats(self, metrics: ShareOfVoiceMetrics, competitor_data: List[CompetitorShareData]) -> List[str]:
        """Analyze competitive threats based on share of voice data"""
        
        threats_prompt = f"""
        Analyze competitive threats based on this share of voice data:
        
        Brand Position: #{metrics.market_position} with {metrics.share_percentage:.1f}% share
        
        Competitor Performance:
        {chr(10).join([f"- {comp.competitor_name}: {comp.share_percentage:.1f}% (Growth: {comp.growth_rate:.1f}%)" for comp in competitor_data[:5]])}
        
        Identify 3-5 key threats to market position and share of voice.
        """
        
        try:
            threats_response = await self.ai_client.query_model_by_name("chatgpt", threats_prompt)
            if threats_response:
                threats = [threat.strip() for threat in threats_response.split('\n') if threat.strip() and not threat.strip().startswith('-')]
                return threats[:5]
        except Exception as e:
            print(f"Error analyzing threats: {e}")
        
        return ["Competitor growth in key segments", "Market share erosion risk", "Brand visibility challenges"]

    async def _generate_recommendations(self, metrics: ShareOfVoiceMetrics, competitor_data: List[CompetitorShareData], insights: List[str]) -> List[str]:
        """Generate actionable recommendations based on share of voice analysis"""
        
        recommendations_prompt = f"""
        Based on this share of voice analysis, provide 5-7 specific, actionable recommendations:
        
        Current Performance:
        - Share of Voice: {metrics.share_percentage:.1f}%
        - Market Position: #{metrics.market_position}
        - Visibility Score: {metrics.visibility_score:.1f}
        
        Key Insights:
        {chr(10).join([f"- {insight}" for insight in insights[:3]])}
        
        Focus on specific actions to improve share of voice and market position.
        """
        
        try:
            recommendations_response = await self.ai_client.query_model_by_name("chatgpt", recommendations_prompt)
            if recommendations_response:
                recommendations = [rec.strip() for rec in recommendations_response.split('\n') if rec.strip() and not rec.strip().startswith('-')]
                return recommendations[:7]
        except Exception as e:
            print(f"Error generating recommendations: {e}")
        
        return [
            "Increase content marketing frequency",
            "Target high-impact keywords",
            "Improve brand mention quality",
            "Monitor competitor strategies",
            "Optimize AI model visibility"
        ]

    async def _save_metrics_to_db(self, metrics: ShareOfVoiceMetrics):
        """Save share of voice metrics to database"""
        try:
            doc = {
                "brand_id": metrics.brand_id,
                "workspace_id": metrics.workspace_id,
                "timeframe": metrics.timeframe.value,
                "total_mentions": metrics.total_mentions,
                "brand_mentions": metrics.brand_mentions,
                "competitor_mentions": metrics.competitor_mentions,
                "share_percentage": metrics.share_percentage,
                "market_position": metrics.market_position,
                "visibility_score": metrics.visibility_score,
                "context_breakdown": {context.value: count for context, count in metrics.context_breakdown.items()},
                "trending_topics": metrics.trending_topics,
                "ai_model_breakdown": metrics.ai_model_breakdown,
                "calculated_at": metrics.calculated_at,
                "confidence_score": metrics.confidence_score
            }
            
            await self.db_store.insert_one(self.metrics_collection, doc)
        except Exception as e:
            print(f"Error saving share of voice metrics: {e}")

    def _convert_db_to_metrics(self, doc: Dict) -> ShareOfVoiceMetrics:
        """Convert database document to ShareOfVoiceMetrics"""
        context_breakdown = {}
        for context_str, count in doc.get("context_breakdown", {}).items():
            try:
                context_breakdown[MentionContext(context_str)] = count
            except ValueError:
                pass  # Skip invalid context values
        
        calculated_at = doc["calculated_at"]
        if isinstance(calculated_at, str):
            from datetime import datetime
            calculated_at = datetime.fromisoformat(calculated_at.replace('Z', '+00:00'))
        
        return ShareOfVoiceMetrics(
            brand_id=doc["brand_id"],
            workspace_id=doc["workspace_id"],
            timeframe=TimeFrame(doc["timeframe"]),
            total_mentions=doc["total_mentions"],
            brand_mentions=doc["brand_mentions"],
            competitor_mentions=doc["competitor_mentions"],
            share_percentage=doc["share_percentage"],
            market_position=doc["market_position"],
            visibility_score=doc["visibility_score"],
            context_breakdown=context_breakdown,
            trending_topics=doc["trending_topics"],
            ai_model_breakdown=doc["ai_model_breakdown"],
            calculated_at=calculated_at,
            confidence_score=doc["confidence_score"]
        )
