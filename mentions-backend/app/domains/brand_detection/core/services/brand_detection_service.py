from typing import List, Dict, Optional
import json
import re
from app.domains.ai_monitoring.core.services.ai_client_service import AIClientService


class BrandDetectionService:
    
    def __init__(self):
        self.ai_client_service = AIClientService()
        self.strategies = {
            'ai_powered': self._ai_powered_detection,
            'url_based': self._url_based_detection,
            'fallback': self._fallback_detection
        }
    
    def detect_brand(self, input_text: str, strategy: str = 'ai_powered') -> Dict:
        detection_strategy = self.strategies.get(strategy, self.strategies['fallback'])
        return detection_strategy(input_text)
    
    def _ai_powered_detection(self, input_text: str) -> Dict:
        brand_name = self._extract_brand_name(input_text)
        
        brand_analysis = self._analyze_brand_with_ai(brand_name)
        competitors = self._discover_competitors_with_ai(brand_name, brand_analysis.get('industry', ''))
        confidence = self._calculate_confidence(brand_analysis, competitors)
        
        return {
            'brand_name': brand_analysis.get('name', brand_name),
            'industry': brand_analysis.get('industry', 'Technology'),
            'description': brand_analysis.get('description', f"{brand_name} is a technology platform"),
            'competitors': competitors,
            'confidence': confidence
        }
    
    def _url_based_detection(self, input_text: str) -> Dict:
        brand_name = self._extract_brand_name(input_text)
        return {
            'brand_name': brand_name,
            'industry': 'Technology',
            'description': f"{brand_name} is a technology platform",
            'competitors': [],
            'confidence': 60
        }
    
    def _fallback_detection(self, input_text: str) -> Dict:
        brand_name = input_text.strip().capitalize()
        return {
            'brand_name': brand_name,
            'industry': 'Unknown',
            'description': f"Unable to analyze {brand_name} - please try again",
            'competitors': [],
            'confidence': 0
        }
    
    def _extract_brand_name(self, input_text: str) -> str:
        cleaned = re.sub(r'https?://', '', input_text)
        cleaned = re.sub(r'\.(com|io|so|org|net|co).*', '', cleaned)
        
        parts = cleaned.split('.')
        if len(parts) > 1:
            return parts[0].capitalize()
        
        return input_text.strip().capitalize()
    
    def _analyze_brand_with_ai(self, brand_name: str) -> Dict:
        prompt = f"""
        Analyze the brand "{brand_name}" and provide the following information in JSON format:
        {{
            "name": "Official brand name",
            "industry": "Primary industry category",
            "description": "Brief description of what the company does"
        }}
        
        Be specific and accurate. If you don't know the brand, make reasonable inferences based on the name.
        """
        
        try:
            response = self.ai_client_service.query_model_by_name("chatgpt", prompt)
            
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
            
            return {
                "name": brand_name,
                "industry": "Technology",
                "description": f"{brand_name} is a technology platform"
            }
        
        except Exception as e:
            print(f"AI brand analysis failed: {e}")
            return {
                "name": brand_name,
                "industry": "Technology", 
                "description": f"{brand_name} is a technology platform"
            }
    
    def _discover_competitors_with_ai(self, brand_name: str, industry: str) -> List[str]:
        prompt = f"""
        List the top 5 direct competitors of {brand_name} in the {industry} industry.
        
        Provide only the company names, one per line, without numbers or bullets.
        Focus on well-known, established competitors that users would recognize.
        """
        
        try:
            response = self.ai_client_service.query_model_by_name("chatgpt", prompt)
            
            lines = response.strip().split('\n')
            competitors = []
            
            for line in lines:
                cleaned = re.sub(r'^\d+\.?\s*', '', line.strip())
                cleaned = re.sub(r'^[-•*]\s*', '', cleaned)
                
                if cleaned and len(cleaned) > 2:
                    competitors.append(cleaned)
            
            return competitors[:5] if competitors else []
        
        except Exception as e:
            print(f"AI competitor discovery failed: {e}")
            return []
    
    def _calculate_confidence(self, brand_analysis: Dict, competitors: List[str]) -> int:
        confidence = 50
        
        if brand_analysis.get('name') and brand_analysis.get('industry'):
            confidence += 20
        
        if competitors and not any('Competitor' in comp for comp in competitors):
            confidence += 25
        
        return min(confidence, 95)
