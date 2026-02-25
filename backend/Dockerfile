FROM python:3.12-slim
WORKDIR /app

# Install system dependencies for some python packages if needed
RUN apt-get update && apt-get install -y gcc g++ libffi-dev

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000

# Using gunicorn/uvicorn for production-like performance, here just uvicorn
CMD ["uvicorn", "main_backend:app", "--host", "0.0.0.0", "--port", "8000"]
