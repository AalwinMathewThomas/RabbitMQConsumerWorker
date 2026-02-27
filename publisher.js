const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://localhost:5672';
const QUEUE_NAME = 'tasks';

async function sendMessage(message) {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    
    await channel.assertQueue(QUEUE_NAME, {
      durable: true
    });
    
    channel.sendToQueue(QUEUE_NAME, Buffer.from(message), {
      persistent: true
    });
    
    console.log(`Sent: ${message}`);
    
    setTimeout(() => {
      connection.close();
      process.exit(0);
    }, 500);
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

const message = process.argv[2] || 'Hello from RabbitMQ!';
sendMessage(message);