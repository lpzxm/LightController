import React, { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import ControlPanel from './components/ControlPanel'

export default function App() {
  const [messages, setMessages] = useState([])
  const socketRef = useRef(null)

  useEffect(() => {
    // Crear socket aquí, por montaje (evita problemas con HMR / scope de módulo)
    const socket = io('http://localhost:3001', {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })
    socketRef.current = socket

    socket.on('connect', () => console.log('socket connected', socket.id))
    socket.on('connect_error', (err) => console.error('connect_error client:', err))
    socket.on('connect_timeout', (timeout) => console.error('connect_timeout:', timeout))
    socket.on('reconnect_attempt', (n) => console.log('reconnect attempt', n))
    socket.on('arduino-message', m => setMessages(prev => [m, ...prev].slice(0, 20)))
    socket.on('disconnect', (reason) => console.log('socket disconnected', reason))

    // cleanup: quitar listeners y desconectar solo esta instancia
    return () => {
      if (!socket) return
      socket.off('connect')
      socket.off('connect_error')
      socket.off('connect_timeout')
      socket.off('reconnect_attempt')
      socket.off('arduino-message')
      socket.off('disconnect')
      try {
        socket.disconnect()
      } catch (e) {
        console.warn('Error al desconectar socket en cleanup:', e)
      }
      socketRef.current = null
    }
  }, []) // monta solo una vez

  // pasa socketRef.current a ControlPanel en vez de socket directo
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Semáforo Web — Control</h1>
        <ControlPanel socket={socketRef} />

        <div className="mt-6">
          <h2 className="font-semibold">Logs Arduino (últimos mensajes)</h2>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-700">
            {messages.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}
