import re
from typing import Any, List, Optional


class ValidationError(Exception):
    def __init__(self, message: str, field: Optional[str] = None):
        self.message = message
        self.field = field
        super().__init__(message)


class Validator:
    @staticmethod
    def validate_email(email: str) -> bool:
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return bool(re.match(pattern, email))
    
    @staticmethod
    def validate_required(value: Any, field_name: str) -> None:
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValidationError(f"{field_name} is required", field_name)
    
    @staticmethod
    def validate_length(value: str, max_length: int, field_name: str) -> None:
        if len(value) > max_length:
            raise ValidationError(
                f"{field_name} must be {max_length} characters or less", 
                field_name
            )
    
    @staticmethod
    def validate_range(value: float, min_val: float, max_val: float, field_name: str) -> None:
        if not (min_val <= value <= max_val):
            raise ValidationError(
                f"{field_name} must be between {min_val} and {max_val}", 
                field_name
            )
    
    @staticmethod
    def validate_positive(value: int, field_name: str) -> None:
        if value <= 0:
            raise ValidationError(f"{field_name} must be positive", field_name)


class BusinessRuleValidator:
    @staticmethod
    def validate_workspace_name(name: str) -> None:
        Validator.validate_required(name, "workspace_name")
        Validator.validate_length(name, 100, "workspace_name")
        
        if not re.match(r'^[a-zA-Z0-9\s\-_.,]+$', name):
            raise ValidationError("Workspace name contains invalid characters")
    
    @staticmethod
    def validate_brand_name(name: str) -> None:
        Validator.validate_required(name, "brand_name")
        Validator.validate_length(name, 50, "brand_name")
