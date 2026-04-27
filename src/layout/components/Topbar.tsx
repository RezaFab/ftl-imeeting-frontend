function Topbar() {
  return (
    <header className="topbar">
      <div className="brand">
        <img src="/logo-ftl.png" alt="FTL" className="brand-logo" />
        <span className="brand-text">iMeeting</span>
      </div>

      <div className="topbar-right">
        <button className="icon-btn" type="button" aria-label="Notifikasi">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 22a2.4 2.4 0 0 0 2.2-1.5h-4.4A2.4 2.4 0 0 0 12 22Zm7-5.2V11a7 7 0 1 0-14 0v5.8L3.2 19h17.6L19 16.8Z"
              fill="currentColor"
            />
          </svg>
        </button>

        <button className="profile-btn" type="button">
          <img src="/profile-photo.png" alt="Profile" className="profile-photo" />
          <span>John Doe</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="chevron-down">
            <path
              d="M6.7 9.3a1 1 0 0 1 1.4 0L12 13.2l3.9-3.9a1 1 0 0 1 1.4 1.4l-4.6 4.6a1 1 0 0 1-1.4 0L6.7 10.7a1 1 0 0 1 0-1.4Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Topbar
