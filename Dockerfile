# Use Microsoft's official Playwright image so browsers/deps are pre-installed.
FROM mcr.microsoft.com/playwright:v1.66.1-jammy

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV CI=true

CMD ["npx", "playwright", "test"]
