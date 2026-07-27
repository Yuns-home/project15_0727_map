// 지도 아래 카페 목록 카드 영역. cafes는 가짜 배열이며,
// 나중에 실제 cafes 테이블 조회 결과로 그대로 교체된다.
export default function CafeListSection({ cafes }) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-lg font-semibold text-gray-900">카페 목록</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cafes.map((cafe) => (
          <div
            key={cafe.id}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-1 flex items-center justify-between">
              <h3 className="font-medium text-gray-900">{cafe.name}</h3>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                {cafe.category}
              </span>
            </div>
            <p className="text-sm text-gray-500">{cafe.address}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
