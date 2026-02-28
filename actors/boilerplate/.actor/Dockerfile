# Apify Actor — Python boilerplate
# Base image: https://hub.docker.com/r/apify/actor-python/tags
FROM apify/actor-python:3.12

# Copy requirements first for better Docker layer caching
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the source code
COPY . ./

# Run the Actor
CMD ["python", "-m", "src.main"]
