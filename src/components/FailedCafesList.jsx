// 지오코딩(주소 -> 좌표 변환)에 실패한 카페 목록을 안내하는 영역.
export default function FailedCafesList({ cafes }) {
  if (cafes.length === 0) return null

  return (
    <section className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <h2 className="mb-2 text-sm font-semibold text-amber-800">
        위치를 찾지 못한 카페 ({cafes.length}개)
      </h2>
      <ul className="space-y-1 text-sm text-amber-700">
        {cafes.map((cafe, i) => (
          <li key={`${cafe.name}-${cafe.address}-${i}`}>
            {cafe.name} — {cafe.address}
          </li>
        ))}
      </ul>
    </section>
  )
}
