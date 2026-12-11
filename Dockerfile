FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json .

RUN npm install

COPY . .

CMD npm run build

FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80