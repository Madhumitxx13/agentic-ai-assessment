FROM python:3.12-slim
WORKDIR /app

RUN apt-get update && apt-get install -y gcc g++

# Install data science dependencies
RUN pip install --no-cache-dir numpy scipy scikit-learn xgboost pandas
RUN pip install --no-cache-dir --extra-index-url https://download.pytorch.org/whl/cpu torch torchvision
RUN pip install --no-cache-dir fastapi uvicorn shap lime

COPY . .

EXPOSE 8001
CMD ["uvicorn", "main_ml:app", "--host", "0.0.0.0", "--port", "8001"]
