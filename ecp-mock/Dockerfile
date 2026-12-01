FROM {{DOCKER_INTERNAL_REG}}/node:20-bullseye
WORKDIR /app
COPY routes ./routes
COPY index.js .
COPY package.json .
RUN npm install
EXPOSE 8080
CMD ["node", "index.js"]