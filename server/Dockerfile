FROM node:22-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --omit=dev
COPY server/src ./src
COPY client /app/client
ENV NODE_ENV=production PORT=5000
EXPOSE 5000
CMD ["npm", "start"]
