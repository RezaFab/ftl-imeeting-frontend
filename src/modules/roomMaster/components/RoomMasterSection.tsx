import type { FormEvent } from 'react'
import type { RoomOption, UnitOption } from '../../../services/meeting'
import type { RoomMasterFormState } from '../types'

type RoomMasterSectionProps = {
  roomMasterList: RoomOption[]
  unitNameById: Map<string, string>
  roomMasterError: string
  isRoomMasterLoading: boolean
  masterError: string
  roomMasterNotice: string
  units: UnitOption[]
  roomMasterForm: RoomMasterFormState
  isMasterLoading: boolean
  isRoomMasterSubmitting: boolean
  onRetry: () => void
  onEditRoom: (room: RoomOption) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onResetForm: () => void
  onFormChange: (patch: Partial<RoomMasterFormState>) => void
}

function RoomMasterSection({
  roomMasterList,
  unitNameById,
  roomMasterError,
  isRoomMasterLoading,
  masterError,
  roomMasterNotice,
  units,
  roomMasterForm,
  isMasterLoading,
  isRoomMasterSubmitting,
  onRetry,
  onEditRoom,
  onSubmit,
  onResetForm,
  onFormChange,
}: RoomMasterSectionProps) {
  return (
    <div className="master-room-grid">
      <section className="card room-table-card">
        {roomMasterError && (
          <div className="state-banner state-banner-error">
            <span>{roomMasterError}</span>
            <button type="button" onClick={onRetry}>
              Coba Lagi
            </button>
          </div>
        )}

        <div className="table-wrap">
          <table className="room-table master-room-table">
            <thead>
              <tr>
                <th>UNIT</th>
                <th>NAMA RUANGAN</th>
                <th>KAPASITAS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {isRoomMasterLoading ? (
                <tr>
                  <td colSpan={4} className="table-state">
                    Memuat data ruangan...
                  </td>
                </tr>
              ) : roomMasterList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="table-state">
                    Belum ada data ruangan.
                  </td>
                </tr>
              ) : (
                roomMasterList.map((room) => (
                  <tr key={room.id}>
                    <td>{unitNameById.get(room.unitId) || '-'}</td>
                    <td>{room.name}</td>
                    <td>{room.capacity ? `${room.capacity} Orang` : '-'}</td>
                    <td>
                      <button
                        type="button"
                        className="table-action-btn"
                        onClick={() => onEditRoom(room)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <form className="card master-room-form-card" onSubmit={onSubmit}>
        <h2>{roomMasterForm.roomId ? 'Edit Ruangan' : 'Tambah Ruangan'}</h2>

        {masterError && <p className="state-text state-text-error">{masterError}</p>}
        {roomMasterNotice && <p className="state-text state-text-success">{roomMasterNotice}</p>}

        <div className="form-grid one-column">
          <label className="field-block">
            <span>Unit</span>
            <select
              value={roomMasterForm.unitId}
              onChange={(event) => onFormChange({ unitId: event.target.value })}
              disabled={isMasterLoading || isRoomMasterSubmitting}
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
            <span>Nama Ruangan</span>
            <input
              type="text"
              placeholder="Contoh: Ruang Prambanan"
              value={roomMasterForm.name}
              onChange={(event) => onFormChange({ name: event.target.value })}
              disabled={isRoomMasterSubmitting}
            />
          </label>

          <label className="field-block">
            <span>Kapasitas</span>
            <input
              type="number"
              min={1}
              placeholder="Jumlah orang"
              value={roomMasterForm.capacity}
              onChange={(event) => onFormChange({ capacity: event.target.value })}
              disabled={isRoomMasterSubmitting}
            />
          </label>
        </div>

        <div className="form-actions master-room-actions">
          <button
            type="button"
            className="danger-btn"
            onClick={onResetForm}
            disabled={isRoomMasterSubmitting}
          >
            Reset
          </button>
          <button type="submit" className="primary-btn" disabled={isRoomMasterSubmitting}>
            {isRoomMasterSubmitting ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RoomMasterSection
