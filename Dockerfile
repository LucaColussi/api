FROM node:24-alpine

WORKDIR /app

ENV PORT=80
EXPOSE $PORT

ENV DB_HOST=localhost
ENV DB_PORT=5432
ENV DB_NAME=postgres
ENV DB_USER=postgres
ENV DB_PASS=postgres

ENV JWT_SECRET='rSkD$*L0@iS6G*'

COPY package*.json ./
RUN npm install

# Install ts-node and nodemon globally for development
RUN npm install -g ts-node nodemon

COPY . .

RUN npm run build

CMD [ "npm", "run", "start" ]
