import React, { useEffect, useState } from 'react'

export default function ControlPanel({ socket }) {
    // socket puede ser: a) un ref ( { current: Socket } ) o b) la instancia Socket directamente
    const [connected, setConnected] = useState(true)

    const getSocket = () => {
        if (!socket) return null
        // si es ref
        if (typeof socket === 'object' && 'current' in socket) return socket.current
        // si es la instancia directa
        return socket
    }

    useEffect(() => {
        const s = getSocket()
        if (!s) {
            setConnected(false)
            return
        }

        const onConnect = () => setConnected(true)
        const onDisconnect = () => setConnected(false)
        const onError = (err) => console.error('Server error via socket:', err)

        s.on('connect', onConnect)
        s.on('disconnect', onDisconnect)
        s.on('error', onError)

        // estado inicial
        setConnected(!!s.connected)

        return () => {
            try {
                s.off('connect', onConnect)
                s.off('disconnect', onDisconnect)
                s.off('error', onError)
            } catch (e) {
                // noop
            }
        }
    }, [socket])

    const send = ch => {
        const s = getSocket()
        if (!s) {
            console.warn('No socket instance available to emit', ch)
            return
        }
        if (!s.connected) {
            console.warn('Socket not connected — cannot send', ch)
            // opcional: mostrar feedback al usuario con alert o toast
            return
        }
        s.emit('send-char', ch)
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded">
                <div className="flex items-center justify-between">
                    <h3 className="font-medium">Focos manuales</h3>
                    <span className={`text-sm ${connected ? 'text-green-600' : 'text-red-500'}`}>
                        {connected ? 'Conectado' : 'Desconectado'}
                    </span>
                </div>

                <div className="mt-3 flex gap-2">
                    <button
                        onClick={() => send('q')}
                        className="px-3 py-2 rounded bg-indigo-500 text-white"
                        disabled={!connected}
                    >
                        Edificio 1 (pin5 - Tecla 'Q')
                    </button>
                    <button
                        onClick={() => send('w')}
                        className="px-3 py-2 rounded bg-indigo-500 text-white"
                        disabled={!connected}
                    >
                        Edificio 2 (pin6 - Tecla 'W')
                    </button>
                    <button
                        onClick={() => send('e')}
                        className="px-3 py-2 rounded bg-indigo-500 text-white"
                        disabled={!connected}
                    >
                        Edificio 3 (pin7 - Tecla 'E')
                    </button>
                    <button
                        onClick={() => send('r')}
                        className="px-3 py-2 rounded bg-indigo-500 text-white"
                        disabled={!connected}
                    >
                        Edificio 4 (pin8 - Tecla 'R')
                    </button>
                </div>
            </div>

            <div className="p-4 border rounded">
                <h3 className="font-medium">Foco IR</h3>
                <div className="mt-3 flex gap-2">
                    <button
                        onClick={() => send('t')}
                        className="px-3 py-2 rounded bg-amber-500 text-white"
                        disabled={!connected}
                    >
                        Luces de Farolas (pin9 - Tecla 'T')
                    </button>
                </div>
                <p className="mt-2 text-sm text-gray-600">
                    Presiona el botón para que el foco IR responda al sensor (presiona otra vez para fijarlo ENCENDIDO).
                </p>
            </div>

            <div className="p-4 border rounded md:col-span-2">
                <h3 className="font-medium">Control semáforo</h3>
                <p className="mt-2 text-sm text-gray-600">
                    La secuencia del semáforo corre en el Arduino. Aquí solo controlamos los focos y el modo IR via caracteres enviados al Arduino.
                </p>
            </div>
        </div>
    )
}
