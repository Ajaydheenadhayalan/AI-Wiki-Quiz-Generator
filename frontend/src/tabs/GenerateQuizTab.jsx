import React, { useState } from 'react'
import { generateQuiz } from '../services/api'
import QuizDisplay from '../components/QuizDisplay'

export default function GenerateQuizTab(){
  const [url, setUrl] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true); setData(null)
    try {
      const res = await generateQuiz(url)
      setData(res)
    } catch (err) {
      setError(err.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid md:grid-cols-5 gap-6">
      <div className="md:col-span-2">
        <div className="card">
          <h3 className="text-lg font-semibold">Generate a quiz</h3>
          <p className="text-white/60 text-sm mt-1">Paste any Wikipedia article URL and we’ll create a quiz with 5–10 MCQs.</p>

          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <input
              type="url"
              required
              placeholder="https://en.wikipedia.org/wiki/Alan_Turing"
              value={url}
              onChange={e=>setUrl(e.target.value)}
              className="input"
            />
            <button className="btn btn-primary w-full" disabled={loading}>
              {loading ? 'Generating…' : 'Generate Quiz'}
            </button>
          </form>

          {error && <div className="mt-3 text-red-300 text-sm">{error}</div>}

          <hr className="sep" />

          <div className="text-xs text-white/60 space-y-1">
            <div>Tips</div>
            <ul className="list-disc list-inside space-y-1">
              <li>Try topics with rich text (biographies, technologies, history).</li>
              <li>If Wikipedia blocks the request, retry after a minute.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="md:col-span-3">
        {!data && (
          <div className="card text-white/60">
            Your results will appear here after generation.
          </div>
        )}
        {data && <QuizDisplay data={data} />}
      </div>
    </div>
  )
}
