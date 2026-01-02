FROM node:18

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

COPY startup.sh .
RUN chmod +x startup.sh

CMD ["./startup.sh"]
