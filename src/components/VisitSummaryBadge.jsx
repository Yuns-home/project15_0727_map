// 지도 위에 떠 있는 방문 현황 요약 배지.
// totalCount/visitedCount는 mock이든 실제 데이터든 동일한 인터페이스로 받는다
// (CLAUDE.md 개발 순서 규칙: mock -> 실데이터 교체 시 이 컴포넌트는 그대로 둔다).
// 비로그인 상태에서는 visitedCount가 null로 들어오고, 이때는 로그인 유도 문구를 보여준다.
export default function VisitSummaryBadge({ totalCount, visitedCount, loading }) {
  return (
    <div className="absolute top-3 left-3 z-10 rounded-full border border-gray-200 bg-white/90 px-4 py-2 text-sm font-medium text-gray-800 shadow-sm backdrop-blur">
      {visitedCount == null ? (
        <span>
          총 {totalCount}곳 · <span className="text-gray-500">로그인하면 방문 현황을 볼 수 있어요</span>
        </span>
      ) : (
        <span>
          총 {totalCount}곳 중{' '}
          <span className="font-semibold text-blue-600">
            {loading ? '...' : visitedCount}곳
          </span>{' '}
          방문 완료
        </span>
      )}
    </div>
  )
}
