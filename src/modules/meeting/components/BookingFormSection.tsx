import type { FormEvent } from 'react'
import type { ConsumptionOption, RoomOption, UnitOption } from '../../../services/meeting'
import type { BookingFormState } from '../types'
import { formatNominalInput } from '../utils'

type BookingFormSectionProps = {
  form: BookingFormState
  units: UnitOption[]
  rooms: RoomOption[]
  consumptionTypes: ConsumptionOption[]
  selectedRoom: RoomOption | null
  isMasterLoading: boolean
  isRoomsLoading: boolean
  isSubmitting: boolean
  masterError: string
  submitError: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
  onUnitChange: (unitId: string) => void
  onFormChange: (patch: Partial<BookingFormState>) => void
  onToggleConsumption: (consumptionId: string) => void
}

function BookingFormSection({
  form,
  units,
  rooms,
  consumptionTypes,
  selectedRoom,
  isMasterLoading,
  isRoomsLoading,
  isSubmitting,
  masterError,
  submitError,
  onSubmit,
  onCancel,
  onUnitChange,
  onFormChange,
  onToggleConsumption,
}: BookingFormSectionProps) {
  return (
    <form className="card booking-form" onSubmit={onSubmit}>
      <section className="form-section">
        <h2>Informasi Ruang Meeting</h2>

        {masterError && <p className="state-text state-text-error">{masterError}</p>}

        <div className="form-grid two-column">
          <label className="field-block">
            <span>Unit</span>
            <select
              value={form.unitId}
              onChange={(event) => onUnitChange(event.target.value)}
              disabled={isMasterLoading || isSubmitting}
            >
              <option value="">Pilih Unit</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            <span>Pilihan Ruangan Meeting</span>
            <select
              value={form.roomId}
              onChange={(event) => onFormChange({ roomId: event.target.value })}
              disabled={!form.unitId || isRoomsLoading || isSubmitting}
            >
              <option value="">Pilih Ruangan Meeting</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            <span>Kapasitas Ruangan</span>
            <input
              type="text"
              value={selectedRoom ? `${selectedRoom.capacity} Orang` : ''}
              placeholder="Kapasitas Ruangan"
              readOnly
            />
          </label>
        </div>
      </section>

      <section className="form-section">
        <h2>Informasi Rapat</h2>

        <div className="form-grid three-column">
          <label className="field-block">
            <span>
              Tanggal Rapat <b>*</b>
            </span>
            <div className="input-icon-wrap">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M7 2.9v2.2M17 2.9v2.2M4 9.1h16M6.2 5.1h11.6A2.2 2.2 0 0 1 20 7.3v11.5a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 18.8V7.3a2.2 2.2 0 0 1 2.2-2.2Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="date"
                value={form.meetingDate}
                onChange={(event) => onFormChange({ meetingDate: event.target.value })}
                disabled={isSubmitting}
              />
            </div>
          </label>

          <label className="field-block">
            <span>Pilihan Waktu Mulai</span>
            <input
              type="time"
              value={form.startTime}
              onChange={(event) => onFormChange({ startTime: event.target.value })}
              disabled={isSubmitting}
            />
          </label>

          <label className="field-block">
            <span>Waktu Selesai</span>
            <input
              type="time"
              value={form.endTime}
              onChange={(event) => onFormChange({ endTime: event.target.value })}
              disabled={isSubmitting}
            />
          </label>

          <label className="field-block">
            <span>Jumlah Peserta</span>
            <input
              type="number"
              min={1}
              placeholder="Masukan Jumlah Peserta"
              value={form.participantCount}
              onChange={(event) => onFormChange({ participantCount: event.target.value })}
              disabled={isSubmitting}
            />
          </label>

          <div className="field-block full-width">
            <span>Jenis Konsumsi</span>
            <div className="check-list">
              {consumptionTypes.map((option) => (
                <label key={option.id} className="check-item">
                  <input
                    type="checkbox"
                    checked={form.consumptions.includes(option.id)}
                    onChange={() => onToggleConsumption(option.id)}
                    disabled={isSubmitting}
                  />
                  <span>{option.label}</span>
                </label>
              ))}

              {!consumptionTypes.length && !isMasterLoading && (
                <span className="state-text">Jenis konsumsi belum tersedia.</span>
              )}
            </div>
          </div>

          <label className="field-block">
            <span>Nominal Konsumsi</span>
            <div className="currency-field">
              <span>Rp</span>
              <input
                type="text"
                inputMode="decimal"
                value={form.consumptionAmount}
                onChange={(event) => onFormChange({
                  consumptionAmount: formatNominalInput(event.target.value),
                })}
                disabled={isSubmitting}
                placeholder="0"
              />
            </div>
          </label>
        </div>

        {submitError && <p className="state-text state-text-error">{submitError}</p>}
      </section>

      <div className="form-actions">
        <button type="button" className="danger-btn" onClick={onCancel} disabled={isSubmitting}>
          Batal
        </button>
        <button type="submit" className="primary-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}

export default BookingFormSection
