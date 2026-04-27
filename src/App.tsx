import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import PageHeader from './layout/components/PageHeader'
import Sidebar from './layout/components/Sidebar'
import Topbar from './layout/components/Topbar'
import type { PageView } from './layout/types'
import BookingFormSection from './modules/meeting/components/BookingFormSection'
import MeetingListSection from './modules/meeting/components/MeetingListSection'
import type { BookingFormState } from './modules/meeting/types'
import { getVisiblePages, parseNominalInput } from './modules/meeting/utils'
import RoomMasterSection from './modules/roomMaster/components/RoomMasterSection'
import type { RoomMasterFormState } from './modules/roomMaster/types'
import {
  ApiError,
  createMeeting,
  createRoom,
  fetchConsumptionTypes,
  fetchMeetings,
  fetchRooms,
  fetchUnits,
  updateRoom,
  type ApiListMeta,
  type ConsumptionOption,
  type MeetingSummary,
  type RoomOption,
  type UnitOption,
} from './services/meeting'

const INITIAL_META: ApiListMeta = {
  page: 1,
  perPage: 10,
  total: 0,
}

const INITIAL_FORM: BookingFormState = {
  unitId: '',
  roomId: '',
  meetingDate: '',
  startTime: '',
  endTime: '',
  participantCount: '',
  consumptions: [],
  consumptionAmount: '',
}

const INITIAL_ROOM_MASTER_FORM: RoomMasterFormState = {
  roomId: '',
  unitId: '',
  name: '',
  capacity: '',
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

function App() {
  const [view, setView] = useState<PageView>('list')
  const [meetings, setMeetings] = useState<MeetingSummary[]>([])
  const [meta, setMeta] = useState<ApiListMeta>(INITIAL_META)
  const [isMeetingsLoading, setIsMeetingsLoading] = useState(true)
  const [meetingsError, setMeetingsError] = useState('')

  const [units, setUnits] = useState<UnitOption[]>([])
  const [rooms, setRooms] = useState<RoomOption[]>([])
  const [consumptionTypes, setConsumptionTypes] = useState<ConsumptionOption[]>([])
  const [isMasterLoading, setIsMasterLoading] = useState(false)
  const [isRoomsLoading, setIsRoomsLoading] = useState(false)
  const [masterError, setMasterError] = useState('')

  const [form, setForm] = useState<BookingFormState>(INITIAL_FORM)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [roomMasterList, setRoomMasterList] = useState<RoomOption[]>([])
  const [isRoomMasterLoading, setIsRoomMasterLoading] = useState(false)
  const [roomMasterError, setRoomMasterError] = useState('')
  const [roomMasterNotice, setRoomMasterNotice] = useState('')
  const [roomMasterForm, setRoomMasterForm] = useState<RoomMasterFormState>(
    INITIAL_ROOM_MASTER_FORM,
  )
  const [isRoomMasterSubmitting, setIsRoomMasterSubmitting] = useState(false)

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === form.roomId) ?? null,
    [rooms, form.roomId],
  )

  const totalPages = Math.max(1, Math.ceil(meta.total / meta.perPage))
  const visiblePages = useMemo(
    () => getVisiblePages(meta.page, totalPages),
    [meta.page, totalPages],
  )

  const showingFrom = meta.total === 0 ? 0 : (meta.page - 1) * meta.perPage + 1
  const showingTo = Math.min(meta.total, meta.page * meta.perPage)

  const unitNameById = useMemo(() => {
    const map = new Map<string, string>()

    units.forEach((unit) => {
      map.set(unit.id, unit.name)
    })

    return map
  }, [units])

  const pageTitle = view === 'room-master' ? 'Master Data Ruangan' : 'Ruang Meeting'

  const breadcrumbLabel =
    view === 'form'
      ? 'Ruang Meeting > Pesan Ruangan'
      : view === 'room-master'
        ? 'Master Data Ruangan'
        : 'Ruang Meeting'

  const loadMeetings = useCallback(async (page: number, perPage: number) => {
    setIsMeetingsLoading(true)
    setMeetingsError('')

    try {
      const response = await fetchMeetings({ page, perPage })
      setMeetings(response.items)
      setMeta(response.meta)
    } catch (error: unknown) {
      setMeetings([])
      setMeetingsError(getErrorMessage(error, 'Gagal memuat data meeting.'))
    } finally {
      setIsMeetingsLoading(false)
    }
  }, [])

  const loadUnitsData = useCallback(async () => {
    setIsMasterLoading(true)
    setMasterError('')

    try {
      const unitsData = await fetchUnits()
      setUnits(unitsData)
    } catch (error: unknown) {
      setMasterError(getErrorMessage(error, 'Gagal memuat data unit.'))
    } finally {
      setIsMasterLoading(false)
    }
  }, [])

  const loadBookingMasterData = useCallback(async () => {
    setIsMasterLoading(true)
    setMasterError('')

    try {
      const [unitsData, consumptionData] = await Promise.all([
        fetchUnits(),
        fetchConsumptionTypes(),
      ])

      setUnits(unitsData)
      setConsumptionTypes(consumptionData)
    } catch (error: unknown) {
      setMasterError(getErrorMessage(error, 'Gagal memuat data master form.'))
    } finally {
      setIsMasterLoading(false)
    }
  }, [])

  const loadRoomsByUnit = useCallback(async (unitId: string) => {
    if (!unitId) {
      setRooms([])
      return
    }

    setIsRoomsLoading(true)
    setMasterError('')

    try {
      const roomData = await fetchRooms(unitId)
      setRooms(roomData)
    } catch (error: unknown) {
      setRooms([])
      setMasterError(getErrorMessage(error, 'Gagal memuat daftar ruangan.'))
    } finally {
      setIsRoomsLoading(false)
    }
  }, [])

  const loadRoomMasterList = useCallback(async () => {
    setIsRoomMasterLoading(true)
    setRoomMasterError('')

    try {
      const roomData = await fetchRooms()
      setRoomMasterList(roomData)
    } catch (error: unknown) {
      setRoomMasterList([])
      setRoomMasterError(getErrorMessage(error, 'Gagal memuat master ruangan.'))
    } finally {
      setIsRoomMasterLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    void fetchMeetings({
      page: INITIAL_META.page,
      perPage: INITIAL_META.perPage,
    })
      .then((response) => {
        if (cancelled) {
          return
        }

        setMeetings(response.items)
        setMeta(response.meta)
        setMeetingsError('')
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }

        setMeetings([])
        setMeetingsError(getErrorMessage(error, 'Gagal memuat data meeting.'))
      })
      .finally(() => {
        if (cancelled) {
          return
        }

        setIsMeetingsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const openBookingForm = () => {
    setForm(INITIAL_FORM)
    setSubmitError('')
    setMasterError('')
    setRooms([])
    setView('form')

    if (!units.length || !consumptionTypes.length) {
      void loadBookingMasterData()
    }
  }

  const openRoomMasterPage = () => {
    setView('room-master')
    setRoomMasterNotice('')
    setRoomMasterForm(INITIAL_ROOM_MASTER_FORM)

    if (!units.length) {
      void loadUnitsData()
    }

    void loadRoomMasterList()
  }

  const handleUnitChange = (unitId: string) => {
    setForm((previous) => ({
      ...previous,
      unitId,
      roomId: '',
    }))
    setRooms([])

    if (unitId) {
      void loadRoomsByUnit(unitId)
    }
  }

  const handleBookingFormChange = (patch: Partial<BookingFormState>) => {
    setForm((previous) => ({ ...previous, ...patch }))
  }

  const toggleConsumption = (consumptionId: string) => {
    setForm((previous) => {
      const exists = previous.consumptions.includes(consumptionId)

      return {
        ...previous,
        consumptions: exists
          ? previous.consumptions.filter((item) => item !== consumptionId)
          : [...previous.consumptions, consumptionId],
      }
    })
  }

  const handleSubmitBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const participantCount = Number(form.participantCount)
    const parsedConsumptionAmount = parseNominalInput(form.consumptionAmount)
    const consumptionAmount = parsedConsumptionAmount ?? 0

    if (!form.unitId || !form.roomId) {
      setSubmitError('Unit dan ruangan wajib dipilih.')
      return
    }

    if (!form.meetingDate || !form.startTime || !form.endTime) {
      setSubmitError('Tanggal rapat, waktu mulai, dan waktu selesai wajib diisi.')
      return
    }

    if (form.startTime >= form.endTime) {
      setSubmitError('Waktu selesai harus lebih besar dari waktu mulai.')
      return
    }

    if (!Number.isFinite(participantCount) || participantCount <= 0) {
      setSubmitError('Jumlah peserta harus lebih dari 0.')
      return
    }

    if (
      form.consumptions.length > 0
      && (parsedConsumptionAmount === null || consumptionAmount <= 0)
    ) {
      setSubmitError('Nominal konsumsi wajib diisi jika jenis konsumsi dipilih.')
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      await createMeeting({
        unitId: form.unitId,
        roomId: form.roomId,
        meetingDate: form.meetingDate,
        startTime: form.startTime,
        endTime: form.endTime,
        participantCount,
        consumptions: form.consumptions,
        consumptionAmount,
      })

      setForm(INITIAL_FORM)
      setRooms([])
      setView('list')
      await loadMeetings(1, meta.perPage)
    } catch (error: unknown) {
      setSubmitError(getErrorMessage(error, 'Gagal menyimpan pemesanan meeting.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditRoom = (room: RoomOption) => {
    setRoomMasterNotice('')
    setRoomMasterForm({
      roomId: room.id,
      unitId: room.unitId,
      name: room.name,
      capacity: room.capacity ? String(room.capacity) : '',
    })
  }

  const resetRoomMasterForm = () => {
    setRoomMasterNotice('')
    setRoomMasterForm(INITIAL_ROOM_MASTER_FORM)
  }

  const handleRoomMasterFormChange = (patch: Partial<RoomMasterFormState>) => {
    setRoomMasterForm((previous) => ({ ...previous, ...patch }))
  }

  const handleRoomMasterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload = {
      unitId: roomMasterForm.unitId,
      name: roomMasterForm.name.trim(),
      capacity: Number(roomMasterForm.capacity),
    }

    if (!payload.unitId) {
      setRoomMasterError('Unit ruangan wajib dipilih.')
      return
    }

    if (!payload.name) {
      setRoomMasterError('Nama ruangan wajib diisi.')
      return
    }

    if (!Number.isFinite(payload.capacity) || payload.capacity <= 0) {
      setRoomMasterError('Kapasitas ruangan harus lebih dari 0.')
      return
    }

    setRoomMasterError('')
    setRoomMasterNotice('')
    setIsRoomMasterSubmitting(true)

    try {
      if (roomMasterForm.roomId) {
        await updateRoom(roomMasterForm.roomId, payload)
        setRoomMasterNotice('Data ruangan berhasil diperbarui.')
      } else {
        await createRoom(payload)
        setRoomMasterNotice('Data ruangan berhasil ditambahkan.')
      }

      setRoomMasterForm(INITIAL_ROOM_MASTER_FORM)
      await loadRoomMasterList()
    } catch (error: unknown) {
      setRoomMasterError(getErrorMessage(error, 'Gagal menyimpan data ruangan.'))
    } finally {
      setIsRoomMasterSubmitting(false)
    }
  }

  return (
    <div className="imeeting-app">
      <Topbar />

      <div className="layout-body">
        <Sidebar
          view={view}
          onOpenMeetingList={() => setView('list')}
          onOpenRoomMaster={openRoomMasterPage}
        />

        <main className="content">
          <PageHeader
            view={view}
            pageTitle={pageTitle}
            breadcrumbLabel={breadcrumbLabel}
            onBackToMeetingList={() => setView('list')}
            onOpenBookingForm={openBookingForm}
            onResetRoomMasterForm={resetRoomMasterForm}
          />

          {view === 'list' && (
            <MeetingListSection
              meetings={meetings}
              meta={meta}
              totalPages={totalPages}
              visiblePages={visiblePages}
              isMeetingsLoading={isMeetingsLoading}
              meetingsError={meetingsError}
              showingFrom={showingFrom}
              showingTo={showingTo}
              onRetry={() => void loadMeetings(meta.page, meta.perPage)}
              onChangePage={(page) => void loadMeetings(page, meta.perPage)}
            />
          )}

          {view === 'form' && (
            <BookingFormSection
              form={form}
              units={units}
              rooms={rooms}
              consumptionTypes={consumptionTypes}
              selectedRoom={selectedRoom}
              isMasterLoading={isMasterLoading}
              isRoomsLoading={isRoomsLoading}
              isSubmitting={isSubmitting}
              masterError={masterError}
              submitError={submitError}
              onSubmit={handleSubmitBooking}
              onCancel={() => setView('list')}
              onUnitChange={handleUnitChange}
              onFormChange={handleBookingFormChange}
              onToggleConsumption={toggleConsumption}
            />
          )}

          {view === 'room-master' && (
            <RoomMasterSection
              roomMasterList={roomMasterList}
              unitNameById={unitNameById}
              roomMasterError={roomMasterError}
              isRoomMasterLoading={isRoomMasterLoading}
              masterError={masterError}
              roomMasterNotice={roomMasterNotice}
              units={units}
              roomMasterForm={roomMasterForm}
              isMasterLoading={isMasterLoading}
              isRoomMasterSubmitting={isRoomMasterSubmitting}
              onRetry={() => void loadRoomMasterList()}
              onEditRoom={handleEditRoom}
              onSubmit={handleRoomMasterSubmit}
              onResetForm={resetRoomMasterForm}
              onFormChange={handleRoomMasterFormChange}
            />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
