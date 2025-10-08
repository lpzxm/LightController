require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: { origin: '*' },
        methods: ["GET", "POST"],
        // credentials: true
    }
});


const PORT = process.env.PORT || 3001;
const SERIAL_PORT = process.env.SERIAL_PORT || '';
const BAUDRATE = parseInt(process.env.BAUDRATE || '9600', 10);


let port;
let parser;


if (!SERIAL_PORT) {
    console.warn('No SERIAL_PORT definido en .env — el servidor arrancará pero sin conexión serie.');
} else {
    port = new SerialPort({ path: SERIAL_PORT, baudRate: BAUDRATE, autoOpen: false });
    parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));


    port.open(err => {
        if (err) return console.error('Error abriendo puerto serie:', err.message);
        console.log('Puerto serie abierto en', SERIAL_PORT);
    });


    parser.on('data', line => {
        console.log('[ARDUINO]', line);
        io.emit('arduino-message', line);
    });


    port.on('error', err => console.error('Serial error:', err));
}


app.use(express.static('public'));

io.engine.on('connection_error', (err) => {
    console.error('Engine connection_error:', err);
});

io.on('connection', socket => {
    console.log('Cliente conectado', socket.id);

    socket.on('send-char', ch => {
        console.log('recv send-char from client:', ch);
        // Enviar un solo carácter a Arduino
        if (port && port.isOpen) {
            port.write(String(ch), err => {
                if (err) console.error('Error enviando a Arduino:', err.message);
                else console.log('Enviado a Arduino:', ch);
            });
        } else {
            console.warn('Puerto serie no abierto — no se envía:', ch);
            socket.emit('error', 'Puerto serie no abierto en servidor');
        }
    });


    socket.on('disconnect', () => console.log('Cliente desconectado', socket.id));
});


server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
