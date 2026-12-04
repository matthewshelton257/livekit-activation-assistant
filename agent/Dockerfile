FROM ghcr.io/astral-sh/uv:0.9 AS uv
FROM python:3.12-slim
COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /app
RUN groupadd --system agent && useradd --system --gid agent --create-home agent
COPY --chown=agent:agent pyproject.toml ./
COPY --chown=agent:agent src ./src
RUN chown agent:agent /app
USER agent
RUN uv sync --no-dev && uv run python src/agent.py download-files
CMD ["/app/.venv/bin/python", "src/agent.py", "start"]
