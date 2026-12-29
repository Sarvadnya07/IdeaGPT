from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional
from datetime import datetime

TARGET_USERS_MAX_LENGTH = 500


def _validate_target_users_length(value: Optional[str]) -> Optional[str]:
    if value is not None and len(value) > TARGET_USERS_MAX_LENGTH:
        raise ValueError(
            f"target_users must be at most {TARGET_USERS_MAX_LENGTH} characters (got {len(value)})."
        )
    return value


class IdeaBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)
    problem_statement: str = Field(..., min_length=10, max_length=5000)
    solution_description: str = Field(..., min_length=10, max_length=5000)
    target_users: Optional[str] = Field(None, max_length=TARGET_USERS_MAX_LENGTH)
    industry: Optional[str] = Field(None, max_length=100)
    business_model: Optional[str] = Field(None, max_length=200)
    stage: Optional[str] = Field(None, max_length=100)
    tags: Optional[str] = Field(None, max_length=200)
    notes: Optional[str] = Field(None, max_length=5000)
    is_draft: Optional[bool] = True

    @field_validator("target_users", mode="before")
    @classmethod
    def check_target_users_length(cls, value: Optional[str]) -> Optional[str]:
        return _validate_target_users_length(value)

class IdeaCreate(IdeaBase):
    pass

class IdeaUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=100)
    problem_statement: Optional[str] = Field(None, min_length=10, max_length=5000)
    solution_description: Optional[str] = Field(None, min_length=10, max_length=5000)
    target_users: Optional[str] = Field(None, max_length=TARGET_USERS_MAX_LENGTH)
    industry: Optional[str] = Field(None, max_length=100)
    business_model: Optional[str] = Field(None, max_length=200)
    stage: Optional[str] = Field(None, max_length=100)
    tags: Optional[str] = Field(None, max_length=200)
    notes: Optional[str] = Field(None, max_length=5000)
    is_draft: Optional[bool] = None

    @field_validator("target_users", mode="before")
    @classmethod
    def check_target_users_length(cls, value: Optional[str]) -> Optional[str]:
        return _validate_target_users_length(value)

class IdeaResponse(BaseModel):
    id: str
    project_id: str
    title: str
    problem_statement: str
    solution_description: str
    target_users: Optional[str] = None
    industry: Optional[str] = None
    business_model: Optional[str] = None
    stage: Optional[str] = None
    tags: Optional[str] = None
    notes: Optional[str] = None
    is_draft: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
