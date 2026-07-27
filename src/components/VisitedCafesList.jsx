import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// 로그인한 본인이 "방문했어요"로 체크한 카페만 모아보는 목록.
// 실제 접근 제어는 visit_notes의 RLS(auth.uid() = user_id)가 담당하므로,
// 여기서는 visited = true 조건만 추가로 걸어 필터링한다.
export default function VisitedCafesList({ user, refreshKey, onSelectCafe }) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) {
      setNotes([])
      return
    }

    setLoading(true)
    supabase
      .from('visit_notes')
      .select('id, place_name, address, lat, lng, impression')
      .eq('user_id', user.id)
      .eq('visited', true)
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        setLoading(false)
        if (!error) setNotes(data ?? [])
      })
  }, [user, refreshKey])

  if (!user) {
    return (
      <section className="mt-6 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
        로그인하면 방문한 카페를 모아볼 수 있어요.
      </section>
    )
  }

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-lg font-semibold text-gray-900">방문한 카페</h2>

      {loading && <p className="text-sm text-gray-500">불러오는 중...</p>}

      {!loading && notes.length === 0 && (
        <p className="text-sm text-gray-500">아직 방문 체크한 카페가 없어요.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((note) => (
          <button
            key={note.id}
            type="button"
            onClick={() => onSelectCafe?.(note)}
            className="rounded-lg border border-gray-200 bg-white p-4 text-left shadow-sm hover:border-gray-300 hover:shadow"
          >
            <h3 className="font-medium text-gray-900">{note.place_name}</h3>
            <p className="text-sm text-gray-500">{note.address}</p>
            {note.impression && (
              <p className="mt-2 text-sm text-gray-700">"{note.impression}"</p>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}
