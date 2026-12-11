FROM node:18-alpine
RUN npm install -g nodemon
WORKDIR /app
COPY . .
RUN npm install
ENV DEBUG='sweemworker:*'
ENTRYPOINT ["npm", "run", "dev"]
