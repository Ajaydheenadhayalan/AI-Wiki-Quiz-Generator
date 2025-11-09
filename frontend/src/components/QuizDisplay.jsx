import React, { useState } from 'react'

export default function QuizDisplay({ data }) {
  const [tab, setTab] = useState('overview')
  if (!data) return null

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{data.title}</h2>
          <p className="text-white/60 text-sm">{data.url}</p>
        </div>
        <div className="flex gap-2">
          <button className={`btn ${tab==='overview'?'btn-primary':'btn-ghost'}`} onClick={()=>setTab('overview')}>Overview</button>
          <button className={`btn ${tab==='questions'?'btn-primary':'btn-ghost'}`} onClick={()=>setTab('questions')}>Questions</button>
        </div>
      </div>

      {tab==='overview' && (
        <div className="mt-5 space-y-4">
          <p className="text-white/80">{data.summary}</p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="card">
              <div className="text-white/60 text-xs">People</div>
              <div className="mt-1 text-sm">{data.key_entities?.people?.join(', ') || '—'}</div>
            </div>
            <div className="card">
              <div className="text-white/60 text-xs">Organizations</div>
              <div className="mt-1 text-sm">{data.key_entities?.organizations?.join(', ') || '—'}</div>
            </div>
            <div className="card">
              <div className="text-white/60 text-xs">Locations</div>
              <div className="mt-1 text-sm">{data.key_entities?.locations?.join(', ') || '—'}</div>
            </div>
          </div>
          <div>
            <div className="text-white/60 text-xs mb-1">Sections</div>
            <div className="flex flex-wrap gap-2">
              {(data.sections||[]).map((s,i)=>(<span key={i} className="tag">{s}</span>))}
            </div>
          </div>
          {data.related_topics?.length>0 && (
            <div>
              <div className="text-white/60 text-xs mb-1">Related topics</div>
              <div className="flex flex-wrap gap-2">
                {data.related_topics.map((s,i)=>(<span key={i} className="tag">{s}</span>))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab==='questions' && (
        <div className="mt-5 space-y-4">
          {data.quiz?.map((q, idx) => (
            <div key={idx} className="rounded-xl border border-white/10 bg-white/[.04] p-4">
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="font-semibold">Q{idx+1}. {q.question}</h3>
                <span className="tag capitalize">{q.difficulty}</span>
              </div>
              <ul className="grid md:grid-cols-2 gap-2 mt-2">
                {q.options.map((opt,i)=>(
                  <li key={i} className="rounded-lg border border-white/10 bg-white/[.03] px-3 py-2">{opt}</li>
                ))}
              </ul>
              <div className="mt-3 text-teal-200/90">
                <span className="font-semibold">Answer:</span> {q.answer}
              </div>
              <div className="text-white/70 text-sm">
                <span className="font-semibold">Why:</span> {q.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
