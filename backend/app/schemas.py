
from pydantic import BaseModel, Field
from typing import Any


# Request model
class QuestionRequest(BaseModel):
    question: str = Field(
        min_length=3,
        max_length=500,
        description="Question asked by the user"
    )


# Response model
class QuestionResponse(BaseModel):
    question: str
    sql_query: str
    columns: list[str]
    rows: list[list[Any]]
    row_count: int
    explanation: str