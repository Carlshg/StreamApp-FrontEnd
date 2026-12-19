// Den letzten Schrägstrich abschneiden, damit vor /api keiner doppelt steht.
const backend = (process.env.BACKEND_URL || 'http://127.0.0.1:8080').replace(/\/$/, '')

export default {
  devIndicators: false,
  // So gehen auch die API-Aufrufe über dieselbe Adresse und der Browser schickt das Session-Cookie mit.
  async rewrites() {
    return [{ source: '/api/:path*', destination: backend + '/api/:path*' }]
  },
}
