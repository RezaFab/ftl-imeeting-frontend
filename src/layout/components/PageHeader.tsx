import type { PageView } from '../types'

type PageHeaderProps = {
  view: PageView
  pageTitle: string
  breadcrumbLabel: string
  onBackToMeetingList: () => void
  onOpenBookingForm: () => void
  onResetRoomMasterForm: () => void
}

function PageHeader({
  view,
  pageTitle,
  breadcrumbLabel,
  onBackToMeetingList,
  onOpenBookingForm,
  onResetRoomMasterForm,
}: PageHeaderProps) {
  return (
    <section className="page-header">
      <div className="header-title">
        <button
          type="button"
          className="back-btn"
          aria-label="Kembali"
          onClick={onBackToMeetingList}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M14.9 6.1 9 12l5.9 5.9"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div>
          <h1>{pageTitle}</h1>
          <p className="breadcrumb">{breadcrumbLabel}</p>
        </div>
      </div>

      <div className="header-actions">
        {view === 'list' && (
          <button className="primary-btn" type="button" onClick={onOpenBookingForm}>
            <span className="btn-icon">+</span>
            Pesan Ruangan
          </button>
        )}

        {view === 'room-master' && (
          <button className="primary-btn" type="button" onClick={onResetRoomMasterForm}>
            Tambah Ruangan
          </button>
        )}
      </div>
    </section>
  )
}

export default PageHeader
