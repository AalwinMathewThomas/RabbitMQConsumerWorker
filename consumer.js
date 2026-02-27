const express = require('express');
const http = require('http');
const socketIO = require("socket.io");
const amqp = require("amqplib")

const RABBITMQ_URL = 'amqp://localhost:5672';
const QUEUE_NAME = 'tasks';
const PORT = 3000;

const app = express();
const server = http.createServer(app);
const io = socketIO(server)

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

let connectedClients = 0;

io.on('connection', (socket) => {
  connectedClients++;
  console.log(`New client connected. Total clients: ${connectedClients}`);
  socket.emit('status', { message: 'Connected to server', status: 'connected' });  
  socket.on('disconnect', () => {
    connectedClients--;
    console.log(`Client disconnected. Total clients: ${connectedClients}`);
  });
});

async function startConsumer() {
  try {
    console.log('Connecting to RabbitMQ...');
    const connection = await amqp.connect(RABBITMQ_URL);
    console.log('Connected to RabbitMQ');
    
    const channel = await connection.createChannel();
    console.log('Channel created');
    
    await channel.assertQueue(QUEUE_NAME, {
      durable: true 
    });
    console.log(`Queue '${QUEUE_NAME}' is ready`);
    console.log(`Waiting for messages in queue '${QUEUE_NAME}'...`);
    
    channel.consume(QUEUE_NAME, (message) => {
      if (message !== null) {

        const messageContent = message.content.toString();
        console.log(`Received message: ${messageContent}`);
        
        io.emit('message', {
          content: messageContent,
          timestamp: new Date().toLocaleTimeString(),
          queueName: QUEUE_NAME
        });
        
        channel.ack(message);
        console.log(`Message acknowledged and broadcasted to ${connectedClients} client(s)`);
      }
    }, {
      noAck: false 
    });
    
    connection.on('error', (err) => {
      console.error('RabbitMQ connection error:', err);
    });
    
    connection.on('close', () => {
      console.log('RabbitMQ connection closed');
      setTimeout(startConsumer, 5000);
    });
    
  } catch (error) {
    console.error('Error starting consumer:', error);
    console.log('Retrying in 5 seconds...');
    setTimeout(startConsumer, 5000);
  }
}

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Open your browser and visit: http://localhost:${PORT}`);
  
  startConsumer();
});