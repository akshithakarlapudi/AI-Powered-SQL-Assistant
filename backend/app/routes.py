
from fastapi import APIRouter, HTTPException

from app.schemas import QuestionRequest, QuestionResponse
from app.sql_agent import ask_database

router = APIRouter()


@router.post("/ask", response_model=QuestionResponse)
def ask_question(request: QuestionRequest):

    try:
        # Send question to SQL Agent
        response = ask_database(request.question)

        result = response["result"]

        # Convert SQL results into JSON-compatible lists
        rows = [
            list(row) for row in result["rows"]
        ]

        return QuestionResponse(
    question=response["question"],
    sql_query=response["sql_query"],
    columns=result["columns"],
    rows=rows,
    row_count=result["row_count"],
    explanation=response["explanation"]
)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Something went wrong while processing your question."
        )
