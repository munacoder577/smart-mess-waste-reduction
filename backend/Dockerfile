FROM node:20-alpine
WORKDIR /app
COPY package.json tsconfig.json prisma ./
COPY src ./src
RUN npm install && npx prisma generate && npm run build
EXPOSE 4000
CMD ["node", "dist/server.js"]

