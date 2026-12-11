FROM node:18-alpine
RUN npm install -g nodemon
EXPOSE 3000
WORKDIR /app
COPY . .
RUN npm install
ENV DEBUG='sweemag-test1:*'
ENTRYPOINT ["npm", "run", "dev"]