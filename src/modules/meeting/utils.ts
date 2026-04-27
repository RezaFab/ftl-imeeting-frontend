export function formatDateIndo(value: string): string {
  if (!value) {
    return '-'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatTimeRange(startTime: string, endTime: string): string {
  if (!startTime && !endTime) {
    return '-'
  }

  return `${startTime || '-'} s/d ${endTime || '-'}`
}

export function formatNumberIndo(value: number): string {
  if (!Number.isFinite(value)) {
    return '0'
  }

  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatRupiah(value: number): string {
  return `Rp ${formatNumberIndo(value)}`
}

export function formatNominalInput(value: string): string {
  const cleaned = value.replace(/[^\d,]/g, '')

  if (!cleaned) {
    return ''
  }

  const hasTrailingComma = cleaned.endsWith(',')
  const [rawIntegerPart = '', rawFractionPart = ''] = cleaned.split(',')

  const integerDigits = rawIntegerPart.replace(/^0+(?=\d)/, '') || '0'
  const formattedInteger = integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const fractionDigits = rawFractionPart.replace(/[^\d]/g, '').slice(0, 2)

  if (hasTrailingComma && !fractionDigits) {
    return `${formattedInteger},`
  }

  return fractionDigits ? `${formattedInteger},${fractionDigits}` : formattedInteger
}

export function parseNominalInput(value: string): number | null {
  const cleaned = value.replace(/\./g, '').replace(',', '.').trim()

  if (!cleaned) {
    return 0
  }

  const parsed = Number(cleaned)

  return Number.isFinite(parsed) ? parsed : null
}

export function getVisiblePages(currentPage: number, totalPages: number): number[] {
  const pages: number[] = []
  const start = Math.max(1, currentPage - 1)
  const end = Math.min(totalPages, start + 4)
  const adjustedStart = Math.max(1, end - 4)

  for (let page = adjustedStart; page <= end; page += 1) {
    pages.push(page)
  }

  return pages
}
