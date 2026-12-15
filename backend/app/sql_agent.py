
import re
import sqlite3
from pathlib import Path

from langchain_core.prompts import ChatPromptTemplate
from langchain_community.utilities import SQLDatabase

from app.llm import llm


# -----------------------------------
# 1. DATABASE CONFIGURATION
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]
DB_PATH = BASE_DIR / "data" / "absenteeism.db"

# LangChain database connection
db = SQLDatabase.from_uri(
    f"sqlite:///{DB_PATH.as_posix()}"
)


# -----------------------------------
# 2. GET DATABASE SCHEMA
# -----------------------------------

def get_database_schema():
    return db.get_table_info()


# -----------------------------------
# 3. GENERATE SQL USING GROQ
# -----------------------------------

def generate_sql(question):

    schema = get_database_schema()

    prompt = ChatPromptTemplate.from_template("""
    You are an expert SQL assistant.

    Convert the user's question into a valid SQLite SELECT query.

    Database schema:
    {schema}

    User question:
    {question}

    Rules:
    1. Generate only SELECT or WITH queries.
    2. Use only the tables and columns in the schema.
    3. Do not generate INSERT, UPDATE, DELETE or DROP.
    4. Do not invent column names.
    5. Return only the SQL query without explanation.
    """)

    formatted_prompt = prompt.format(
        schema=schema,
        question=question
    )

    response = llm.invoke(formatted_prompt)

    sql_query = response.content.strip()

    # Remove Markdown SQL code blocks if present
    sql_query = re.sub(
        r"^```(?:sql)?\s*|\s*```$",
        "",
        sql_query,
        flags=re.IGNORECASE
    ).strip()

    return sql_query


# -----------------------------------
# 4. VALIDATE SQL QUERY
# -----------------------------------

def validate_sql(sql_query):

    sql = sql_query.strip().rstrip(";").strip()

    if not re.match(r"^(SELECT|WITH)\b", sql, re.IGNORECASE):
        raise ValueError("Only SELECT queries are allowed.")

    # Allow only one SQL statement
    if ";" in sql:
        raise ValueError("Multiple SQL statements are not allowed.")

    forbidden = [
        "INSERT", "UPDATE", "DELETE", "DROP",
        "ALTER", "CREATE", "REPLACE", "ATTACH",
        "DETACH", "PRAGMA", "VACUUM"
    ]

    for keyword in forbidden:
        if re.search(rf"\b{keyword}\b", sql, re.IGNORECASE):
            raise ValueError("Unsafe SQL operation detected.")

    if re.search(
        r"\b(load_extension|readfile|writefile)\s*\(",
        sql,
        re.IGNORECASE
    ):
        raise ValueError("Unsafe SQL function detected.")

    return sql


# -----------------------------------
# 5. EXECUTE SQL SAFELY
# -----------------------------------

def execute_sql(sql_query):

    sql = validate_sql(sql_query)

    # Open database in read-only mode
    connection = sqlite3.connect(
        f"{DB_PATH.as_uri()}?mode=ro",
        uri=True,
        timeout=5
    )

    try:
        connection.execute("PRAGMA query_only = ON")

        cursor = connection.execute(sql)

        # Limit returned rows
        columns = [column[0] for column in cursor.description]
        rows = cursor.fetchmany(100)

        return {
            "columns": columns,
            "rows": rows,
            "row_count": len(rows)
        }

    finally:
        connection.close()


# -----------------------------------
# 6. MAIN QUESTION-ANSWER FUNCTION
# -----------------------------------


def explain_result(question, sql_query, result):

    prompt = f"""
    You are a helpful data analyst.

    A user asked:
    {question}

    SQL query executed:
    {sql_query}

    Database result:
    Columns: {result['columns']}
    Rows: {result['rows']}

    Explain the result in simple, natural English.

    Instructions:
    1. Answer the user's original question directly.
    2. Mention important numerical values.
    3. Use appropriate units when known.
    4. Keep the explanation concise.
    5. Do not invent information.
    6. If no records were found, clearly say so.
    """

    response = llm.invoke(prompt)

    return response.content.strip()


def ask_database(question):

    # Generate SQL
    sql_query = generate_sql(question)

    # Execute SQL
    result = execute_sql(sql_query)

    # Generate natural-language explanation
    explanation = explain_result(
        question,
        sql_query,
        result
    )

    return {
        "question": question,
        "sql_query": sql_query,
        "result": result,
        "explanation": explanation
    }



# -----------------------------------
# 7. TEST THE SQL AGENT
# -----------------------------------

if __name__ == "__main__":

    question = "What is the average age of employees?"

    response = ask_database(question)

    print("\nUser Question:")
    print(response["question"])

    print("\nGenerated SQL:")
    print(response["sql_query"])

    print("\nDatabase Result:")
    print(response["result"])
