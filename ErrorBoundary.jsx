
import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Application error', error, info)
  }

  render() {
    if (!this.state.error) {
      return this.props.children
    }

    return (
      <main className="grid min-h-screen place-items-center bg-ink-950 p-6">
        <div className="surface max-w-lg p-8 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-400" />

          <h1 className="mt-5 text-2xl font-extrabold">
            Something went wrong
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            The page hit an unexpected error.
          </p>

          <button
            className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black"
            onClick={() => window.location.assign('/')}
          >
            Return home
          </button>
        </div>
      </main>
    )
  }
}

export default ErrorBoundary
