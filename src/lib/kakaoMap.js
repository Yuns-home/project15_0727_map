// 카카오맵 SDK 로딩 및 마커 렌더링 헬퍼.
// 지금은 가짜 데이터 화면 단계이지만, 나중에 실제 지오코딩/지도 연동 시
// 아래 함수 이름을 그대로 재사용한다 (CLAUDE.md 개발 순서 규칙 참고).

let kakaoSdkLoadPromise = null

export function loadKakaoMapSdk(appKey) {
  if (window.kakao && window.kakao.maps) {
    return Promise.resolve(window.kakao)
  }
  if (kakaoSdkLoadPromise) {
    return kakaoSdkLoadPromise
  }

  kakaoSdkLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    // libraries=services : 주소 -> 좌표 지오코딩에 필요
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&libraries=services&autoload=false`
    script.onload = () => {
      window.kakao.maps.load(() => resolve(window.kakao))
    }
    script.onerror = reject
    document.head.appendChild(script)
  })

  return kakaoSdkLoadPromise
}

export function createMap(container, center) {
  const { kakao } = window
  return new kakao.maps.Map(container, {
    center: new kakao.maps.LatLng(center.lat, center.lng),
    level: 4,
  })
}

// 마커 목록이 모두 보이도록 지도 범위(bounds)를 맞춘다. 마커가 없으면 아무 것도 하지 않는다.
export function fitBoundsToCafes(map, cafes) {
  const validCafes = cafes.filter((cafe) => cafe.lat != null && cafe.lng != null)
  if (validCafes.length === 0) return

  const { kakao } = window
  const bounds = new kakao.maps.LatLngBounds()
  validCafes.forEach((cafe) => bounds.extend(new kakao.maps.LatLng(cafe.lat, cafe.lng)))
  map.setBounds(bounds)
}

// 이전 마커를 모두 지운다 (마커가 겹쳐 쌓이지 않도록)
export function clearMarkers(markersRef) {
  markersRef.current.forEach((marker) => marker.setMap(null))
  markersRef.current = []
}

// 마커를 새로 그린다. 호출 전 항상 clearMarkers를 먼저 실행한다.
// 마커를 클릭하면 onMarkerClick(cafe)가 호출된다 (방문 체크/소감 팝업을 여는 용도).
export function renderMarkers(map, cafes, markersRef, onMarkerClick) {
  clearMarkers(markersRef)

  const { kakao } = window

  const newMarkers = cafes
    .filter((cafe) => cafe.lat != null && cafe.lng != null)
    .map((cafe) => {
      const position = new kakao.maps.LatLng(cafe.lat, cafe.lng)
      const marker = new kakao.maps.Marker({
        map,
        position,
        title: cafe.name,
      })

      if (onMarkerClick) {
        kakao.maps.event.addListener(marker, 'click', () => onMarkerClick(cafe))
      }

      return marker
    })

  markersRef.current = newMarkers
  return newMarkers
}

// 주소 -> 좌표 캐시. 동일 주소를 재조회하지 않는다.
const geocodeCache = new Map()

// 주소 하나를 좌표로 변환한다. 실패 시 null을 반환한다.
// 여러 주소를 처리할 때는 이 함수를 하나씩 순서대로(await) 호출한다 (병렬 호출 금지).
export function geocodeAddress(address) {
  if (geocodeCache.has(address)) {
    return Promise.resolve(geocodeCache.get(address))
  }

  return new Promise((resolve) => {
    const geocoder = new window.kakao.maps.services.Geocoder()
    geocoder.addressSearch(address, (result, status) => {
      const coords =
        status === window.kakao.maps.services.Status.OK && result[0]
          ? { lat: Number(result[0].y), lng: Number(result[0].x) }
          : null
      geocodeCache.set(address, coords)
      resolve(coords)
    })
  })
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// { name, address, category } 목록을 하나씩 순서대로 지오코딩한다 (병렬 호출 금지, rate limit 방지용 딜레이 포함).
// onProgress(done, total)로 진행 상황을 알린다.
// 반환값: { found: 좌표 포함 카페 배열, failed: 못 찾은 카페 배열 }
export async function geocodeCafes(cafes, { delayMs = 120, onProgress } = {}) {
  const found = []
  const failed = []

  for (let i = 0; i < cafes.length; i++) {
    const cafe = cafes[i]
    const coords = await geocodeAddress(cafe.address)

    if (coords) {
      found.push({ ...cafe, ...coords })
    } else {
      failed.push(cafe)
    }

    onProgress?.(i + 1, cafes.length)

    if (i < cafes.length - 1) {
      await wait(delayMs)
    }
  }

  return { found, failed }
}
