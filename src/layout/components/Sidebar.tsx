import type { PageView } from '../types'

type SidebarProps = {
  view: PageView
  onOpenMeetingList: () => void
  onOpenRoomMaster: () => void
}

function Sidebar({ view, onOpenMeetingList, onOpenRoomMaster }: SidebarProps) {
  return (
    <aside className="sidebar">
      <button
        type="button"
        className={`side-icon ${view === 'room-master' ? '' : 'active'}`}
        aria-label="Ruang meeting"
        onClick={onOpenMeetingList}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 4.5 5 10v8a1 1 0 0 0 1 1h4.2v-5h3.6v5H18a1 1 0 0 0 1-1v-8l-7-5.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </button>

      <button
        type="button"
        className={`side-icon ${view === 'room-master' ? 'active' : ''}`}
        aria-label="Master ruangan"
        onClick={onOpenRoomMaster}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4.8 20h14.4a1 1 0 0 0 1-1V9.2a1 1 0 0 0-.34-.75l-3.9-3.4a1 1 0 0 0-.66-.25H4.8a1 1 0 0 0-1 1V19a1 1 0 0 0 1 1Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M8 20v-4.5h8V20M8.2 9h2.4m3.2 0h2.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </aside>
  )
}

export default Sidebar
