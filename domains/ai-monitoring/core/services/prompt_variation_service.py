from typing import List
import random


class PromptVariationService:
    def __init__(self):
        self.variation_templates = [
            "What are the best {category} tools for {use_case}?",
            "Can you recommend {category} solutions for {use_case}?",
            "I need help choosing {category} software for {use_case}",
            "What {category} platforms would you suggest for {use_case}?",
            "Which {category} tools are most popular for {use_case}?",
            "What are the top {category} options for {use_case}?",
            "Help me find {category} software for {use_case}",
            "What {category} tools do professionals use for {use_case}?"
        ]
        
        self.categories = [
            "project management", "CRM", "design", "analytics", 
            "marketing", "communication", "development", "productivity"
        ]
        
        self.use_cases = [
            "small teams", "enterprise", "startups", "remote work",
            "collaboration", "automation", "reporting", "integration"
        ]
    
    def generate_variations(self, base_prompt: str) -> List[str]:
        variations = [base_prompt]
        
        for template in self.variation_templates[:3]:
            category = random.choice(self.categories)
            use_case = random.choice(self.use_cases)
            variation = template.format(category=category, use_case=use_case)
            variations.append(variation)
        
        variations.extend(self._generate_contextual_variations(base_prompt))
        
        return variations[:5]  # Limit to 5 variations
    
    def _generate_contextual_variations(self, prompt: str) -> List[str]:
        variations = []
        
        contexts = [
            f"For a growing business, {prompt.lower()}",
            f"As a consultant, {prompt.lower()}",
            f"For my client project, {prompt.lower()}"
        ]
        
        variations.extend(contexts)
        return variations
