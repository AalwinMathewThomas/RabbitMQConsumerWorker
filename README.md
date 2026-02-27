# RabbitMQ Real-time Consumer Worker

A Node.js application that consumes messages from RabbitMQ and broadcasts them to web clients in real-time using Socket.IO.

## Overview

This project demonstrates event-driven architecture by connecting a message queue system with real-time web communication. Messages sent to a RabbitMQ queue are instantly delivered to all connected browsers without polling or page refreshes.

## Tech Stack

- Node.js
- Express
- Socket.IO
- RabbitMQ
- amqplib

## Features

- Consumes messages from RabbitMQ queue
- Real-time message broadcasting via Socket.IO
- Support for multiple connected clients
- Automatic reconnection on connection loss
- Message persistence with durable queues

## Project Structure
```
rabbitmq-socketio-app/
├── consumer.js          # RabbitMQ consumer and Socket.IO server
├── publisher.js         # Message publisher for testing
├── public/
│   └── index.html      # Web client interface
├── package.json
└── README.md
```

## How It Works

1. Publisher sends messages to RabbitMQ queue
2. Consumer listens to the queue and receives messages
3. Socket.IO broadcasts messages to all connected web clients
4. Web clients display messages in real-time

## Installation
```bash
npm install
```

## Running the Application

Start RabbitMQ:
```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:management
```

Start the consumer:
```bash
node consumer.js
```

Open browser at `http://localhost:3000`

Send test messages:
```bash
node publisher.js "Your message here"
```

## Dependencies

- express - Web server framework
- socket.io - Real-time bidirectional communication
- amqplib - RabbitMQ client library