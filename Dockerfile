FROM dhi.io/node:24-debian-dev

# === INSTALL UV ===
# COPY --from=ghcr.io/astral-sh/uv:debian-dhi /usr/local/bin/uv /usr/local/bin/uvx /bin/

# === BUILD APP ===
WORKDIR /app
# RUN --mount=type=cache,target=/root/.cache/uv \
#     --mount=type=bind,source=uv.lock,target=uv.lock \
#     uv sync --frozen --no-install-project

# COPY . /app
COPY --exclude=.venv --exclude=node_modules --exclude=dist . /app

# RUN --mount=type=cache,target=/root/.cache/uv \
#     uv sync --locked
RUN --mount=from=ghcr.io/astral-sh/uv:debian-dhi,source=/usr/local/bin/uv,target=/bin/uv \
    uv sync
# RUN source .venv/bin/activate
RUN npm install
RUN npm run build

# == SERVE APP ===
EXPOSE 8000
CMD ["npm", "run", "serve"]
