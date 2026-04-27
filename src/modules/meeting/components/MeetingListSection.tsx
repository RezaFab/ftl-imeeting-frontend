import type { ApiListMeta, MeetingSummary } from '../../../services/meeting'
import { formatDateIndo, formatRupiah, formatTimeRange } from '../utils'

type MeetingListSectionProps = {
  meetings: MeetingSummary[]
  meta: ApiListMeta
  totalPages: number
  visiblePages: number[]
  isMeetingsLoading: boolean
  meetingsError: string
  showingFrom: number
  showingTo: number
  onRetry: () => void
  onChangePage: (page: number) => void
}

function MeetingListSection({
  meetings,
  meta,
  totalPages,
  visiblePages,
  isMeetingsLoading,
  meetingsError,
  showingFrom,
  showingTo,
  onRetry,
  onChangePage,
}: MeetingListSectionProps) {
  return (
    <section className="card room-table-card">
      {meetingsError && (
        <div className="state-banner state-banner-error">
          <span>{meetingsError}</span>
          <button type="button" onClick={onRetry}>
            Coba Lagi
          </button>
        </div>
      )}

      <div className="table-wrap">
        <table className="room-table">
          <thead>
            <tr>
              <th>UNIT</th>
              <th>RUANG MEETING</th>
              <th>KAPASITAS</th>
              <th>TANGGAL RAPAT</th>
              <th>WAKTU</th>
              <th>JUMLAH PESERTA</th>
              <th>JENIS KONSUMSI</th>
            </tr>
          </thead>
          <tbody>
            {isMeetingsLoading ? (
              <tr>
                <td colSpan={7} className="table-state">
                  Memuat data meeting...
                </td>
              </tr>
            ) : meetings.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-state">
                  Belum ada data meeting.
                </td>
              </tr>
            ) : (
              meetings.map((meeting) => (
                <tr key={meeting.id || `${meeting.roomId}-${meeting.meetingDate}-${meeting.startTime}`}>
                  <td>{meeting.unitName || '-'}</td>
                  <td>{meeting.roomName || '-'}</td>
                  <td>{meeting.roomCapacity ? `${meeting.roomCapacity} Orang` : '-'}</td>
                  <td>{formatDateIndo(meeting.meetingDate)}</td>
                  <td>{formatTimeRange(meeting.startTime, meeting.endTime)}</td>
                  <td>{meeting.participantCount ? `${meeting.participantCount} Orang` : '-'}</td>
                  <td>
                    {meeting.consumptions.length ? (
                      <>
                        {meeting.consumptions.map((food) => (
                          <span className="food-item" key={food}>
                            {food}
                          </span>
                        ))}
                        {meeting.consumptionAmount > 0 && (
                          <span className="food-item">{formatRupiah(meeting.consumptionAmount)}</span>
                        )}
                      </>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <p>{`Showing ${showingFrom}-${showingTo} of ${meta.total}`}</p>
        <div className="pagination" aria-label="Pagination">
          <button
            type="button"
            disabled={meta.page <= 1 || isMeetingsLoading}
            onClick={() => onChangePage(meta.page - 1)}
          >
            &lt; Back
          </button>

          {visiblePages.map((page) => (
            <button
              key={page}
              type="button"
              className={page === meta.page ? 'active-page' : ''}
              disabled={isMeetingsLoading}
              onClick={() => onChangePage(page)}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={meta.page >= totalPages || isMeetingsLoading}
            onClick={() => onChangePage(meta.page + 1)}
          >
            Next &gt;
          </button>
        </div>
      </div>
    </section>
  )
}

export default MeetingListSection
