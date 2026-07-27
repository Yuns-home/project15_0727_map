import { useEffect, useState } from 'react'
import Header from './components/Header'
import MapView from './components/MapView'
import CafeListSection from './components/CafeListSection'
import FailedCafesList from './components/FailedCafesList'
import VisitDialog from './components/VisitDialog'
import VisitedCafesList from './components/VisitedCafesList'
import VisitSummaryBadge from './components/VisitSummaryBadge'
import { mockCafes } from './data/mockCafes'
import { parseCafeExcel } from './lib/excelParser'
import { geocodeCafes } from './lib/kakaoMap'
import { supabase } from './lib/supabaseClient'

function App() {
  const [cafes, setCafes] = useState(mockCafes)
  const [failedCafes, setFailedCafes] = useState([])
  const [uploadStatus, setUploadStatus] = useState(null) // null | 'parsing' | 'geocoding' | 'done'
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [selectedCafe, setSelectedCafe] = useState(null)
  const [visitDialogOpen, setVisitDialogOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [visitedRefreshKey, setVisitedRefreshKey] = useState(0)
  const [focusCafe, setFocusCafe] = useState(null)
  const [visitedCount, setVisitedCount] = useState(null)
  const [visitedCountLoading, setVisitedCountLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = () => {
    supabase.auth.signOut()
  }

  // 전체 카페 수: 현재 화면에 로드된(geocode 성공한) 카페 수.
  // 방문 완료 수: 그중 로그인한 본인이 visit_notes에 visited=true로 남긴 카페 수.
  useEffect(() => {
    if (!user) {
      setVisitedCount(null)
      return
    }

    setVisitedCountLoading(true)
    supabase
      .from('visit_notes')
      .select('place_name, address')
      .eq('user_id', user.id)
      .eq('visited', true)
      .then(({ data, error }) => {
        setVisitedCountLoading(false)
        if (error) return

        const visitedKeys = new Set(data.map((n) => `${n.place_name}::${n.address}`))
        const count = cafes.filter((cafe) => visitedKeys.has(`${cafe.name}::${cafe.address}`)).length
        setVisitedCount(count)
      })
  }, [user, cafes, visitedRefreshKey])

  const handleMarkerClick = (cafe) => {
    setSelectedCafe(cafe)
    setVisitDialogOpen(true)
  }

  const handleExcelUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 파일을 다시 선택해도 onChange가 다시 발생하도록 초기화

    if (!file) return

    setUploadStatus('parsing')
    setFailedCafes([])
    setProgress({ done: 0, total: 0 })

    const rows = await parseCafeExcel(file)

    setUploadStatus('geocoding')
    const { found, failed } = await geocodeCafes(rows, {
      onProgress: (done, total) => setProgress({ done, total }),
    })

    const nextCafes = found.map((cafe, i) => ({
      id: `${cafe.name}-${cafe.address}-${i}`,
      ...cafe,
    }))

    // 새 업로드 결과로 완전히 교체 -> 이전 마커는 사라지고 새 마커만 표시된다 (마커 누적 방지)
    setCafes(nextCafes)
    setFailedCafes(failed)
    setUploadStatus('done')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onExcelUpload={handleExcelUpload} user={user} onLogout={handleLogout} />

      <main className="mx-auto max-w-5xl px-6 py-6">
        {uploadStatus && uploadStatus !== 'done' && (
          <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-700">
            {uploadStatus === 'parsing' && '엑셀 파싱 중...'}
            {uploadStatus === 'geocoding' &&
              `지오코딩 중... (${progress.done}/${progress.total})`}
          </div>
        )}

        <MapView cafes={cafes} onMarkerClick={handleMarkerClick} focusCafe={focusCafe}>
          <VisitSummaryBadge
            totalCount={cafes.length}
            visitedCount={visitedCount}
            loading={visitedCountLoading}
          />
        </MapView>
        <FailedCafesList cafes={failedCafes} />
        <VisitedCafesList
          user={user}
          refreshKey={visitedRefreshKey}
          onSelectCafe={setFocusCafe}
        />
        <CafeListSection cafes={cafes} />
      </main>

      <VisitDialog
        cafe={selectedCafe}
        open={visitDialogOpen}
        onOpenChange={setVisitDialogOpen}
        user={user}
        onSaved={() => setVisitedRefreshKey((k) => k + 1)}
      />
    </div>
  )
}

export default App
