export type ApiListMeta = {
  page: number
  perPage: number
  total: number
}

export type MeetingSummary = {
  id: string
  unitId: string
  unitName: string
  roomId: string
  roomName: string
  roomCapacity: number
  meetingDate: string
  startTime: string
  endTime: string
  participantCount: number
  consumptions: string[]
  consumptionAmount: number
}

export type UnitOption = {
  id: string
  name: string
}

export type RoomOption = {
  id: string
  unitId: string
  name: string
  capacity: number
}

export type ConsumptionOption = {
  id: string
  label: string
}

export type UpsertRoomPayload = {
  unitId: string
  name: string
  capacity: number
}

export type CreateMeetingPayload = {
  unitId: string
  roomId: string
  meetingDate: string
  startTime: string
  endTime: string
  participantCount: number
  consumptions: string[]
  consumptionAmount: number
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim()

const MEETINGS_PATH = (import.meta.env.VITE_API_MEETINGS_PATH ?? '/meeting-bookings').trim()
const UNITS_PATH = (import.meta.env.VITE_API_UNITS_PATH ?? '/units').trim()
const ROOMS_PATH = (import.meta.env.VITE_API_ROOMS_PATH ?? '/meeting-rooms').trim()
const CONSUMPTION_TYPES_PATH = (
  import.meta.env.VITE_API_CONSUMPTION_TYPES_PATH ?? '/consumption-types'
).trim()

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null
}

function pickString(...values: Array<unknown>): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }

  return ''
}

function pickNumber(...values: Array<unknown>): number {
  for (const value of values) {
    const normalized = typeof value === 'number' ? value : Number(value)

    if (!Number.isNaN(normalized)) {
      return normalized
    }
  }

  return 0
}

function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  if (!API_BASE_URL) {
    return normalizedPath
  }

  return `${API_BASE_URL.replace(/\/+$/, '')}${normalizedPath}`
}

function withQuery(url: string, params: Record<string, string | number | undefined>): string {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')

  if (!query) {
    return url
  }

  return `${url}${url.includes('?') ? '&' : '?'}${query}`
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      ...options,
    })
  } catch (error: unknown) {
    if (error instanceof TypeError) {
      const baseUrlLabel = API_BASE_URL || window.location.origin

      throw new ApiError(
        `Tidak bisa terhubung ke backend (${baseUrlLabel}). Pastikan service backend aktif.`,
        0,
      )
    }

    throw error
  }

  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message = isRecord(body) ? pickString(body.message, body.error) : ''

    throw new ApiError(
      message || `Request gagal (${response.status})`,
      response.status,
    )
  }

  return body as T
}

function normalizeMeta(raw: unknown): ApiListMeta {
  if (!isRecord(raw)) {
    return { page: 1, perPage: 10, total: 0 }
  }

  return {
    page: Math.max(1, pickNumber(raw.page, raw.currentPage, 1)),
    perPage: Math.max(1, pickNumber(raw.perPage, raw.limit, 10)),
    total: Math.max(0, pickNumber(raw.total, raw.totalData, 0)),
  }
}

function normalizeMeeting(raw: unknown): MeetingSummary {
  if (!isRecord(raw)) {
    throw new ApiError('Format data meeting tidak valid')
  }

  const unitName = pickString(raw.unitName, raw.unit, raw.unit_label)
  const roomName = pickString(raw.roomName, raw.room, raw.room_label)

  return {
    id: pickString(raw.id, raw.bookingId, raw.uuid),
    unitId: pickString(raw.unitId),
    unitName,
    roomId: pickString(raw.roomId),
    roomName,
    roomCapacity: pickNumber(raw.roomCapacity, raw.capacity),
    meetingDate: pickString(raw.meetingDate, raw.date),
    startTime: pickString(raw.startTime, raw.timeStart),
    endTime: pickString(raw.endTime, raw.timeEnd),
    participantCount: pickNumber(raw.participantCount, raw.participants),
    consumptions: toArray(raw.consumptions).map((item) => pickString(item)).filter(Boolean),
    consumptionAmount: pickNumber(raw.consumptionAmount, raw.nominalConsumption),
  }
}

function normalizeUnit(raw: unknown): UnitOption {
  if (!isRecord(raw)) {
    throw new ApiError('Format data unit tidak valid')
  }

  const id = pickString(raw.id, raw.unitId)
  const name = pickString(raw.name, raw.unitName, raw.label)

  if (!id || !name) {
    throw new ApiError('Data unit tidak lengkap')
  }

  return { id, name }
}

function normalizeRoom(raw: unknown): RoomOption {
  if (!isRecord(raw)) {
    throw new ApiError('Format data ruangan tidak valid')
  }

  const id = pickString(raw.id, raw.roomId)
  const name = pickString(raw.name, raw.roomName, raw.label)

  if (!id || !name) {
    throw new ApiError('Data ruangan tidak lengkap')
  }

  return {
    id,
    unitId: pickString(raw.unitId),
    name,
    capacity: pickNumber(raw.capacity, raw.roomCapacity),
  }
}

function normalizeConsumption(raw: unknown): ConsumptionOption {
  if (!isRecord(raw)) {
    throw new ApiError('Format data konsumsi tidak valid')
  }

  const id = pickString(raw.id, raw.value, raw.code)
  const label = pickString(raw.label, raw.name)

  if (!id || !label) {
    throw new ApiError('Data jenis konsumsi tidak lengkap')
  }

  return { id, label }
}

export async function fetchMeetings(params: {
  page: number
  perPage: number
}): Promise<{ items: MeetingSummary[]; meta: ApiListMeta }> {
  const url = withQuery(buildUrl(MEETINGS_PATH), {
    page: params.page,
    perPage: params.perPage,
  })

  const raw = await requestJson<unknown>(url, { method: 'GET' })

  if (!isRecord(raw)) {
    throw new ApiError('Format response list meeting tidak valid')
  }

  const data = toArray(raw.data)

  return {
    items: data.map(normalizeMeeting),
    meta: normalizeMeta(raw.meta),
  }
}

export async function fetchUnits(): Promise<UnitOption[]> {
  const raw = await requestJson<unknown>(buildUrl(UNITS_PATH), { method: 'GET' })

  if (!isRecord(raw)) {
    throw new ApiError('Format response unit tidak valid')
  }

  return toArray(raw.data).map(normalizeUnit)
}

export async function fetchRooms(unitId?: string): Promise<RoomOption[]> {
  const url = withQuery(buildUrl(ROOMS_PATH), { unitId })
  const raw = await requestJson<unknown>(url, { method: 'GET' })

  if (!isRecord(raw)) {
    throw new ApiError('Format response ruangan tidak valid')
  }

  return toArray(raw.data).map(normalizeRoom)
}

export async function createRoom(payload: UpsertRoomPayload): Promise<RoomOption> {
  const raw = await requestJson<unknown>(buildUrl(ROOMS_PATH), {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  if (!isRecord(raw)) {
    throw new ApiError('Format response create ruangan tidak valid')
  }

  const data = isRecord(raw.data) ? raw.data : raw

  return normalizeRoom(data)
}

export async function updateRoom(roomId: string, payload: UpsertRoomPayload): Promise<RoomOption> {
  const raw = await requestJson<unknown>(buildUrl(`${ROOMS_PATH}/${roomId}`), {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

  if (!isRecord(raw)) {
    throw new ApiError('Format response update ruangan tidak valid')
  }

  const data = isRecord(raw.data) ? raw.data : raw

  return normalizeRoom(data)
}

export async function fetchConsumptionTypes(): Promise<ConsumptionOption[]> {
  const raw = await requestJson<unknown>(buildUrl(CONSUMPTION_TYPES_PATH), {
    method: 'GET',
  })

  if (!isRecord(raw)) {
    throw new ApiError('Format response jenis konsumsi tidak valid')
  }

  return toArray(raw.data).map(normalizeConsumption)
}

export async function createMeeting(payload: CreateMeetingPayload): Promise<MeetingSummary> {
  const raw = await requestJson<unknown>(buildUrl(MEETINGS_PATH), {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  if (!isRecord(raw)) {
    throw new ApiError('Format response create meeting tidak valid')
  }

  const data = isRecord(raw.data) ? raw.data : raw

  return normalizeMeeting(data)
}
