import * as XLSX from 'xlsx'

// 헤더 이름 변형(공백, 대소문자, 영문 표기)을 표준 키로 매핑한다.
const HEADER_MAP = {
  이름: 'name',
  name: 'name',
  Name: 'name',
  주소: 'address',
  address: 'address',
  Address: 'address',
  카테고리: 'category',
  category: 'category',
  Category: 'category',
}

function normalizeHeader(header) {
  const trimmed = String(header ?? '').trim()
  return HEADER_MAP[trimmed] ?? trimmed
}

// 엑셀 파일을 읽어 { name, address, category } 배열로 변환한다.
// 이름 또는 주소가 비어 있는 행은 결과에서 제외한다.
export async function parseCafeExcel(file) {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' })

  return rows
    .map((row) => {
      const normalized = {}
      for (const [key, value] of Object.entries(row)) {
        normalized[normalizeHeader(key)] = typeof value === 'string' ? value.trim() : value
      }
      return {
        name: normalized.name ?? '',
        address: normalized.address ?? '',
        category: normalized.category ?? '',
      }
    })
    .filter((cafe) => cafe.name && cafe.address)
}
