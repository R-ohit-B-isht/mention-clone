import re
from typing import List, Dict
from ..entities.mention import Mention, SentimentType, MentionPosition
from ..entities.ai_model import AIResponse
import uuid


class MentionExtractionService:
    def __init__(self):
        self.sentiment_keywords = {
            SentimentType.POSITIVE: [
                "excellent", "great", "best", "amazing", "outstanding", 
                "recommend", "love", "perfect", "fantastic", "superior"
            ],
            SentimentType.NEGATIVE: [
                "terrible", "worst", "awful", "bad", "poor", "disappointing",
                "avoid", "hate", "horrible", "inferior", "useless"
            ]
        }
    
    def extract_mentions(self, response: AIResponse, brand: str, brand_keywords: List[str] = None) -> List[Mention]:
        mentions = []
        text = response.response_text.lower()
        brand_lower = brand.lower()
        
        if not brand_keywords:
            brand_keywords = [brand_lower]
        
        if not any(keyword in text for keyword in brand_keywords):
            return mentions
        
        sentences = self._split_into_sentences(response.response_text)
        position = self._determine_position(sentences, brand_lower)
        
        for i, sentence in enumerate(sentences):
            sentence_lower = sentence.lower()
            for keyword in brand_keywords:
                if keyword in sentence_lower:
                    context = self._extract_context(sentences, i)
                    sentiment = self._analyze_sentiment(context)
                    confidence = self._calculate_confidence(sentence, keyword)
                    sentence_position = self._determine_position_for_sentence(sentences, i, brand)
                    
                    mention = Mention(
                        id=str(uuid.uuid4()),
                        brand_name=brand,
                        brand_id=getattr(response, 'brand_id', None) or 'default-brand-id',
                        ai_response_id=response.id,
                        position=sentence_position,
                        sentiment=sentiment,
                        context=context[:500],
                        confidence_score=confidence
                    )
                    mentions.append(mention)
                    break
        
        return mentions
    
    def _split_into_sentences(self, text: str) -> List[str]:
        sentences = re.split(r'[.!?]+', text)
        return [s.strip() for s in sentences if s.strip()]
    
    def _determine_position(self, sentences: List[str], brand: str) -> MentionPosition:
        brand_lower = brand.lower()
        for i, sentence in enumerate(sentences):
            sentence_lower = sentence.lower()
            if brand_lower in sentence_lower or any(keyword in sentence_lower for keyword in [brand_lower.split()[0], brand_lower.replace(',', '').replace('.', '')]):
                if i == 0:
                    return MentionPosition.FIRST
                elif i == 1:
                    return MentionPosition.SECOND
                elif i == 2:
                    return MentionPosition.THIRD
                else:
                    return MentionPosition.OTHER
        return MentionPosition.NOT_MENTIONED
    
    def _extract_context(self, sentences: List[str], index: int) -> str:
        start = max(0, index - 1)
        end = min(len(sentences), index + 2)
        return " ".join(sentences[start:end])
    
    def _analyze_sentiment(self, context: str) -> SentimentType:
        context_lower = context.lower()
        
        positive_count = sum(1 for word in self.sentiment_keywords[SentimentType.POSITIVE] 
                           if word in context_lower)
        negative_count = sum(1 for word in self.sentiment_keywords[SentimentType.NEGATIVE] 
                           if word in context_lower)
        
        if positive_count > negative_count:
            return SentimentType.POSITIVE
        elif negative_count > positive_count:
            return SentimentType.NEGATIVE
        else:
            return SentimentType.NEUTRAL
    
    def _calculate_confidence(self, sentence: str, brand: str) -> float:
        base_confidence = 0.7
        
        if brand in sentence.lower():
            base_confidence += 0.2
        
        if any(word in sentence.lower() for word in ["recommend", "suggest", "best"]):
            base_confidence += 0.1
        
        return min(1.0, base_confidence)
    
    def _determine_position_for_sentence(self, sentences: List[str], sentence_index: int, brand: str) -> MentionPosition:
        if sentence_index == 0:
            return MentionPosition.FIRST
        elif sentence_index == 1:
            return MentionPosition.SECOND
        elif sentence_index == 2:
            return MentionPosition.THIRD
        else:
            return MentionPosition.OTHER
