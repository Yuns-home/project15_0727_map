import { useEffect, useRef, useState } from 'react'
import { loadKakaoMapSdk, createMap, renderMarkers, fitBoundsToCafes } from '../lib/kakaoMap'

const SEOUL_CITY_HALL = { lat: 37.5663, lng: 126.9779 }

// 지도 영역. cafes는 가짜 배열이 그대로 들어오며, 나중에 실제 카페 목록으로 교체된다.
// focusCafe가 바뀌면 해당 좌표로 지도 중심을 이동한다 (방문한 카페 목록 클릭 시 사용).
export default function MapView({ cafes, onMarkerClick, focusCafe, children }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const onMarkerClickRef = useRef(onMarkerClick)
  const [sdkError, setSdkError] = useState(null)

  onMarkerClickRef.current = onMarkerClick

  useEffect(() => {
    const appKey = import.meta.env.VITE_KAKAO_MAP_KEY

    loadKakaoMapSdk(appKey)
      .then(() => {
        mapRef.current = createMap(containerRef.current, SEOUL_CITY_HALL)
        renderMarkers(mapRef.current, cafes, markersRef, (cafe) => onMarkerClickRef.current?.(cafe))
        fitBoundsToCafes(mapRef.current, cafes)
      })
      .catch(() => setSdkError('카카오맵 SDK를 불러오지 못했습니다. VITE_KAKAO_MAP_KEY를 확인하세요.'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (mapRef.current) {
      renderMarkers(mapRef.current, cafes, markersRef, (cafe) => onMarkerClickRef.current?.(cafe))
      fitBoundsToCafes(mapRef.current, cafes)
    }
  }, [cafes])

  useEffect(() => {
    if (mapRef.current && focusCafe?.lat != null && focusCafe?.lng != null) {
      const { kakao } = window
      mapRef.current.setLevel(3)
      mapRef.current.panTo(new kakao.maps.LatLng(focusCafe.lat, focusCafe.lng))
    }
  }, [focusCafe])

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
      <div ref={containerRef} className="h-full w-full" />
      {children}
      {sdkError && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 px-4 text-center text-sm text-red-600">
          {sdkError}
        </div>
      )}
    </div>
  )
}
