import { useEffect, useRef, useState, type Dispatch, type SetStateAction, type JSX } from 'react'
import { BUDDIES, DATE_STRIP, NEWSLETTER_ISSUES, QUICK_FILL_GROUP, ROSTER_MEMBERS, TIME_SLOTS } from './mock-data'

type Screen = 'home' | 'teesheet' | 'checkout' | 'newsletter' | 'settings'

type PlaceholderModal = {
  title: string
  detail: string
}

type AuthState = {
  isAuthenticated: boolean
  email: string
  password: string
}

type NotificationPreferences = {
  announcements: boolean
  courseUpdates: boolean
  promotions: boolean
  dining: boolean
}

type ProfileVisibility = 'members' | 'buddies' | 'private'
type ThemePreference = 'light' | 'dark' | 'system'
type TextScale = 'standard' | 'large'

type PrivacySettings = {
  profileVisibility: ProfileVisibility
  searchableByEmail: boolean
  shareHandicap: boolean
  twoFactorEnabled: boolean
  dataPersonalization: boolean
  locationServices: boolean
}

type AppearanceSettings = {
  theme: ThemePreference
  textScale: TextScale
  reduceMotion: boolean
  highContrast: boolean
}

type AppState = {
  balance: number
  eventRsvp: boolean
  memberName: string
  memberId: string
  accountEmail: string
  accountPhone: string
  emergencyContact: string
  homeClub: string
  ghinNumber: string
  ghinIndex: string
  selectedDateIndex: number
  selectedSlotIndex: number | null
  selectedTime: string
  selectedDateLabel: string
  memberSlots: (string | null)[]
  bookingMode: boolean
  confirmed: boolean
  newsletterSubscribed: boolean
  newsletterEmail: string
  notificationPreferences: NotificationPreferences
  privacySettings: PrivacySettings
  appearanceSettings: AppearanceSettings
  readArticleIds: number[]
  profilePhoto: string
  profilePhotoUrl: string | null
}

type MemberProfileRecord = {
  memberName: string
  profilePhoto: string
  profilePhotoUrl: string | null
}

const STORAGE_KEY = 'clubunity-member-app-v1'
const MEMBER_PROFILE_KEY = 'clubunity-member-profiles-v1'
const DEMO_PASSWORD = 'club123'

function formatMemberNameFromEmail(email: string): string {
  const localPart = email.trim().toLowerCase().split('@')[0] ?? ''
  const segments = localPart
    .split(/[._-]+/)
    .map(s => s.trim())
    .filter(Boolean)

  if (segments.length === 0) return 'Member'

  return segments
    .map(seg => seg.charAt(0).toUpperCase() + seg.slice(1))
    .join(' ')
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return 'M'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function initialAppState(): AppState {
  return {
    balance: 240,
    eventRsvp: false,
    memberName: 'John Doe',
    memberId: 'PC-204981',
    accountEmail: 'john.doe@email.com',
    accountPhone: '(403) 555-0194',
    emergencyContact: 'Jamie Doe (403) 555-0183',
    homeClub: 'Pebble Creek Country Club',
    ghinNumber: '0192846',
    ghinIndex: '12.4',
    selectedDateIndex: 3,
    selectedSlotIndex: null,
    selectedTime: '',
    selectedDateLabel: `${DATE_STRIP[3]?.day ?? 'TUE'} ${DATE_STRIP[3]?.date ?? '21'}`,
    memberSlots: [null, null, null],
    bookingMode: false,
    confirmed: false,
    newsletterSubscribed: true,
    newsletterEmail: 'john.doe@email.com',
    notificationPreferences: {
      announcements: true,
      courseUpdates: true,
      promotions: false,
      dining: true,
    },
    privacySettings: {
      profileVisibility: 'members',
      searchableByEmail: true,
      shareHandicap: true,
      twoFactorEnabled: false,
      dataPersonalization: true,
      locationServices: false,
    },
    appearanceSettings: {
      theme: 'system',
      textScale: 'standard',
      reduceMotion: false,
      highContrast: false,
    },
    readArticleIds: [],
    profilePhoto: '🏌️‍♂️',
    profilePhotoUrl: null,
  }
}

function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return initialAppState()
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialAppState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    return { ...initialAppState(), ...parsed }
  } catch {
    return initialAppState()
  }
}

function saveAppState(state: AppState) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }
}

function loadMemberProfiles(): Record<string, MemberProfileRecord> {
  if (typeof window === 'undefined') return {}

  try {
    const raw = window.localStorage.getItem(MEMBER_PROFILE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, MemberProfileRecord>
  } catch {
    return {}
  }
}

function saveMemberProfiles(store: Record<string, MemberProfileRecord>) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(MEMBER_PROFILE_KEY, JSON.stringify(store))
  }
}

function ClubUnityLogo({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  const [imageFailed, setImageFailed] = useState(false)

  if (!imageFailed) {
    return (
      <img
        src="/club-unity-logo.png"
        alt="Club Unity"
        onError={() => setImageFailed(true)}
        className={className}
      />
    )
  }

  return compact ? (
    <span className={`text-[10px] font-bold uppercase tracking-[0.15em] text-white ${className}`}>Club Unity</span>
  ) : (
    <div className={`text-[18px] font-bold tracking-[0.16em] text-white ${className}`}>CLUB UNITY</div>
  )
}

/* ─── Shared Bottom Nav ─────────────────────────────────────────────────────── */
function BottomNav({ active, onNavigate }: { active: Screen; onNavigate: (s: Screen) => void }) {
  const items: { key: Screen; label: string; xs: number }[] = [
    { key: 'home', label: 'Home', xs: 49 },
    { key: 'teesheet', label: 'Calendar', xs: 147 },
    { key: 'newsletter', label: 'Newsletter', xs: 245 },
    { key: 'settings', label: 'Settings', xs: 343 },
  ]
  const icons: Record<string, (a: boolean) => JSX.Element> = {
    Home: (a) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M3 10.5L12 3l9 7.5V21a1 1 0 01-1 1H4a1 1 0 01-1-1v-10.5z" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5" fill={a ? '#111827' : 'none'} strokeLinejoin="round"/>
        <path d="M9 22V12h6v10" stroke={a ? '#fff' : '#9CA3AF'} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    Calendar: (a) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="18" rx="2" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5"/>
        <path d="M8 2v4M16 2v4M3 10h18" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="8" cy="15" r="1.2" fill={a ? '#111827' : '#9CA3AF'}/>
        <circle cx="12" cy="15" r="1.2" fill={a ? '#111827' : '#9CA3AF'}/>
        <circle cx="16" cy="15" r="1.2" fill={a ? '#111827' : '#9CA3AF'}/>
      </svg>
    ),
    Newsletter: (a) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="5" width="20" height="15" rx="2" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5"/>
        <path d="M2 8l10 7 10-7" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    Settings: (a) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5"/>
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={a ? '#111827' : '#9CA3AF'} strokeWidth="1.5"/>
      </svg>
    ),
  }

  return (
    <div
      className="flex w-full items-center justify-between border-t border-gray-200 bg-gray-50 px-4"
      style={{ minHeight: 'calc(64px + env(safe-area-inset-bottom))', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {items.map((item, i) => {
        const isActive = active === item.key
        const Icon = icons[item.label]
        return (
          <button
            key={i}
            aria-label={item.label}
            onClick={() => onNavigate(item.key)}
            className="flex w-12 flex-1 flex-col items-center justify-center gap-1 rounded-md border-none bg-transparent p-0 text-xs"
          >
            {Icon(isActive)}
            <span className={`text-[10px] font-medium ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function SignedInTopBar() {
  return (
    <div
      className="cu-topbar flex items-end px-4 pb-2"
      style={{ minHeight: 'calc(58px + env(safe-area-inset-top))', paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="flex items-center">
        <ClubUnityLogo compact className="h-6 w-auto" />
      </div>
    </div>
  )
}

/* ─── Screen 0: Login ─────────────────────────────────────────────────────── */
function LoginScreen({ authState, setAuthState, onLogin }: { authState: AuthState; setAuthState: Dispatch<SetStateAction<AuthState>>; onLogin: () => void }) {
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalizedEmail = authState.email.trim().toLowerCase()
    if (!normalizedEmail) {
      setError('Enter your email or member ID.')
      return
    }

    if (authState.password === DEMO_PASSWORD) {
      setError('')
      onLogin()
      return
    }

    setError('Use password club123 to sign in.')
  }

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-hidden bg-[#3A3F4B] p-3 font-sans">
      <div className="flex flex-1 flex-col rounded-[32px] bg-[#1B2138] px-6 pb-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 36px)' }}>
        <div className="mb-8 flex flex-col items-center text-center text-white">
          <ClubUnityLogo className="h-12 w-auto" />
          <div className="cu-link mt-3 text-[15px] font-medium">Member Portal</div>
        </div>

        <div className="cu-card px-6 py-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="cu-label mb-2 block" htmlFor="email">Email or Member ID</label>
              <input
                id="email"
                type="text"
                value={authState.email}
                onChange={e => setAuthState(prev => ({ ...prev, email: e.target.value }))}
                className="cu-input w-full text-[#1B2138] outline-none"
                placeholder="Enter your email or member ID"
              />
            </div>

            <div>
              <label className="cu-label mb-2 block" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={authState.password}
                onChange={e => setAuthState(prev => ({ ...prev, password: e.target.value }))}
                className="cu-input w-full text-[#1B2138] outline-none"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[14px] text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(prev => !prev)}
                  className="h-4 w-4 rounded border border-[#94A3B8] accent-[#1B2138]"
                />
                Remember me
              </label>
              <button type="button" className="cu-link text-[14px] font-medium">Forgot password?</button>
            </div>

            {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

            <button type="submit" className="cu-primary-button mt-1 flex w-full items-center justify-center text-[16px] font-semibold">
              Sign In
            </button>

            <div className="pt-2">
              <div className="mb-4 h-px w-full bg-[#E2E8F0]" />
              <div className="text-center text-sm text-[#475569]">Don't have an account? <span className="cu-link font-medium">Contact the club</span></div>
            </div>
          </form>
        </div>

        <div className="mt-8 text-center text-[12px]" style={{ color: 'rgba(255,255,255,0.6)' }}>© 2026 Club Unity. All rights reserved.</div>
      </div>
    </div>
  )
}

/* ─── Screen 1: Home Dashboard ──────────────────────────────────────────────── */
function HomeScreen({ onNavigate, appState, setAppState, onOpenPlaceholder }: { onNavigate: (s: Screen) => void; appState: AppState; setAppState: Dispatch<SetStateAction<AppState>>; onOpenPlaceholder: (title: string, detail: string) => void }) {
  const balanceLabel = appState.balance.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  const firstName = appState.memberName.split(' ')[0] ?? appState.memberName

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white font-sans">
      <SignedInTopBar />
      <div className="flex items-start justify-between px-5 pt-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-[11px] font-bold text-gray-700">
            {appState.profilePhotoUrl ? (
              <img src={appState.profilePhotoUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              getInitials(appState.memberName)
            )}
          </div>
          <div>
            <div className="text-base font-bold text-gray-800">Hi, {firstName}!</div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <button
          aria-label="Book a tee time"
          onClick={() => onNavigate('teesheet')}
          className="flex h-24 w-full items-center justify-center rounded-2xl bg-gray-900 text-lg font-semibold text-white"
        >
          Book a Tee Time
        </button>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Account Balance</div>
          <div className="mt-2 text-2xl font-bold text-gray-900">{balanceLabel}</div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setAppState(prev => ({ ...prev, balance: 0 }))}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${appState.balance === 0 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-800'}`}
            >
              {appState.balance === 0 ? 'Paid ✓' : 'Pay Dues'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Upcoming Club Events</div>
          <div className="mt-2 text-base font-semibold text-gray-900">Member-Guest Dinner RSVP</div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setAppState(prev => ({ ...prev, eventRsvp: !prev.eventRsvp }))}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${appState.eventRsvp ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-800'}`}
            >
              {appState.eventRsvp ? 'RSVP’d ✓' : 'RSVP'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 text-sm font-semibold text-gray-900">Coming Soon (Odoo Placeholder Features)</div>
          <div className="space-y-2">
            {[
              {
                label: 'Tee Time History',
                detail: 'This placeholder will connect to Odoo tee time history records with filters and pagination.',
              },
              {
                label: 'Golf Canada Score Posting',
                detail: 'This placeholder will route score sync through Odoo integration services.',
              },
              {
                label: 'Member Statements',
                detail: 'This placeholder will read member statements/invoices from Odoo accounting records.',
              },
              {
                label: 'Club Switcher',
                detail: 'This placeholder will switch active club context from Odoo multi-club memberships.',
              },
            ].map(item => (
              <button
                key={item.label}
                onClick={() => onOpenPlaceholder(item.label, item.detail)}
                className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-left"
              >
                <span className="text-sm text-gray-800">{item.label}</span>
                <span className="text-xs font-semibold text-[#6C6FA8]">Open</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      <BottomNav active="home" onNavigate={onNavigate} />
    </div>
  )
}

/* ─── Screen 2: Tee Sheet ───────────────────────────────────────────────────── */
function TeeSheetScreen({ onNavigate, appState, setAppState }: { onNavigate: (s: Screen) => void; appState: AppState; setAppState: Dispatch<SetStateAction<AppState>> }) {
  const [activeDateIdx, setActiveDateIdx] = useState(appState.selectedDateIndex)
  const [selectedSlot, setSelectedSlot] = useState<number | null>(appState.selectedSlotIndex)

  useEffect(() => {
    setActiveDateIdx(appState.selectedDateIndex)
    setSelectedSlot(appState.selectedSlotIndex)
  }, [appState.selectedDateIndex, appState.selectedSlotIndex])

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white font-sans">
      <SignedInTopBar />
      <div className="relative flex items-center justify-center px-5 py-4">
        <button aria-label="Go back" onClick={() => onNavigate('home')} className="absolute left-5 flex h-8 w-8 items-center justify-center rounded-full bg-transparent p-0">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <span className="text-lg font-bold text-gray-900">Select Date &amp; Time</span>
      </div>

      <div className="mt-5 flex h-20 items-center gap-2 overflow-x-auto px-5 scrollbar-none">
        {DATE_STRIP.map((d, i) => {
          const active = activeDateIdx === i
          return (
            <button
              key={i}
              onClick={() => {
                setActiveDateIdx(i)
                setAppState(prev => ({ ...prev, selectedDateIndex: i, selectedDateLabel: `${d.day} ${d.date}` }))
              }}
              className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg border ${active ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 bg-white text-gray-900'}`}
            >
              <span className={`text-[11px] font-medium tracking-[0.2em] ${active ? 'text-gray-400' : 'text-gray-500'}`}>{d.day}</span>
              <span className={`text-base font-bold ${active ? 'text-white' : 'text-gray-900'}`}>{d.date}</span>
            </button>
          )
        })}
      </div>

      <div className="px-5 pt-6">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Available Times</span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3">
      {TIME_SLOTS.map((slot, i) => {
        const selected = selectedSlot === i
        return (
          <button
            key={i}
            onClick={() => {
              if (!slot.open) return
              const nextSelection = selected ? null : i
              setSelectedSlot(nextSelection)
              setAppState(prev => ({ ...prev, selectedSlotIndex: nextSelection, selectedTime: nextSelection === null ? prev.selectedTime : slot.time }))
            }}
            className={`mb-3 flex h-16 w-full items-center justify-between rounded-2xl border px-4 ${selected ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 bg-white text-gray-900'} ${slot.open ? 'opacity-100' : 'opacity-50'}`}
          >
            <span className={`text-base font-semibold ${selected ? 'text-white' : 'text-gray-900'}`}>{slot.time}</span>
            <span className={`text-sm font-medium ${selected ? 'text-gray-300' : slot.open ? 'text-emerald-600' : 'text-gray-400'}`}>{slot.label}</span>
          </button>
        )
      })}
      </div>

      {selectedSlot !== null && (
        <div className="px-5 pb-4">
          <button
            onClick={() => {
              const selectedDate = DATE_STRIP[activeDateIdx]
              setAppState(prev => ({
                ...prev,
                selectedDateIndex: activeDateIdx,
                selectedDateLabel: `${selectedDate.day} ${selectedDate.date}`,
                selectedSlotIndex: selectedSlot,
                selectedTime: TIME_SLOTS[selectedSlot ?? 0].time,
              }))
              onNavigate('checkout')
            }}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-gray-900 text-sm font-semibold uppercase tracking-[0.2em] text-white"
          >
            Select This Time →
          </button>
        </div>
      )}

      <BottomNav active="teesheet" onNavigate={onNavigate} />
    </div>
  )
}

/* ─── Screen 3: Foursome Checkout ───────────────────────────────────────────── */
type SheetTab = 'buddies' | 'roster' | 'guest' | 'placeholder'

function CheckoutScreen({ onNavigate, appState, setAppState }: { onNavigate: (s: Screen) => void; appState: AppState; setAppState: Dispatch<SetStateAction<AppState>> }) {
  const [slots, setSlots] = useState<(string | null)[]>(appState.memberSlots)
  const [activeSlot, setActiveSlot] = useState<number | null>(null)
  const [tab, setTab] = useState<SheetTab>('buddies')
  const [search, setSearch] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [confirmed, setConfirmed] = useState(appState.confirmed)
  const [ballotMode, setBallotMode] = useState(appState.bookingMode)

  useEffect(() => {
    setSlots(appState.memberSlots)
    setConfirmed(appState.confirmed)
    setBallotMode(appState.bookingMode)
  }, [appState.memberSlots, appState.confirmed, appState.bookingMode])

  const sheetOpen = activeSlot !== null

  const rosterAvailable = ROSTER_MEMBERS.filter(m =>
    !slots.includes(m) && m.toLowerCase().includes(search.toLowerCase())
  )

  const addPlayer = (name: string) => {
    if (activeSlot === null) return
    const next = [...slots]
    next[activeSlot] = name
    setSlots(next)
    setActiveSlot(null)
    setSearch('')
    setGuestName('')
    setGuestEmail('')
    setAppState(prev => ({ ...prev, memberSlots: next }))
  }

  const openSheet = (i: number) => {
    setActiveSlot(i)
    setTab('buddies')
    setSearch('')
  }

  const TABS: { key: SheetTab; label: string }[] = [
    { key: 'buddies', label: 'Buddies' },
    { key: 'roster', label: 'Club Roster' },
    { key: 'guest', label: 'Add Guest' },
    { key: 'placeholder', label: 'Hold Slot' },
  ]

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-white font-sans">
      <SignedInTopBar />
      <div className="relative z-10 flex items-center justify-center px-5 py-4">
        <button aria-label="Go back" onClick={() => onNavigate('teesheet')} className="absolute left-5 flex h-8 w-8 items-center justify-center rounded-full bg-transparent p-0">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="text-lg font-bold text-gray-900">Review Booking</span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3 pb-44">
        <div className="mb-6 rounded-2xl bg-gray-100 p-4">
          <div className="text-sm font-medium text-gray-600">
            Date: {appState.selectedDateLabel || 'Select a date'}
          </div>
          <div className="mt-1 text-sm font-medium text-gray-600">
            Time: {appState.selectedTime || 'Select a time'}
          </div>
        </div>

        <div className="mb-2 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-[11px] font-bold text-white">{getInitials(appState.memberName)}</div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-gray-900">{appState.memberName} (You)</div>
              <div className="text-xs text-gray-500">Primary</div>
            </div>
          </div>
        </div>

        {slots.map((member, i) => (
          <button
            key={i}
            onClick={() => openSheet(i)}
            className="mb-2 flex h-14 w-full items-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-3 text-left"
          >
            <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-gray-300 bg-white text-[10px] font-bold text-gray-700">
              {member ? member.split(' ').map(w => w[0]).join('') : '+'}
            </div>
            <div className="flex-1 text-sm font-medium text-gray-900">
              {member || '+ Add Player to Slot'}
            </div>
            {member && (
              <span
                onClick={e => {
                  e.stopPropagation()
                  const n = [...slots]
                  n[i] = null
                  setSlots(n)
                  setAppState(prev => ({ ...prev, memberSlots: n }))
                }}
                className="ml-2 text-lg text-gray-400"
              >
                ×
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="z-10 border-t border-gray-200 bg-white px-5 py-3">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">Booking mode</span>
          <button aria-label="Toggle booking mode" onClick={() => setBallotMode(m => !m)} className="flex items-center gap-2 rounded-none bg-transparent p-0 text-left">
            <div className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${ballotMode ? 'bg-blue-900' : 'bg-gray-200'}`}>
              <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${ballotMode ? 'left-4' : 'left-0.5'}`} />
            </div>
            <span className={`text-[11px] font-semibold ${ballotMode ? 'text-blue-900' : 'text-gray-500'}`}>{ballotMode ? 'Ballot / Lottery' : 'Standard Booking'}</span>
          </button>
        </div>
        <p className="mb-3 text-center text-[11px] leading-5 text-gray-500">
          Bookings must be modified or canceled 24 hours prior to tee time.
        </p>
        {confirmed ? (
          <div className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="text-sm font-bold uppercase tracking-[0.08em]">
              {ballotMode ? 'BALLOT SUBMITTED' : 'RESERVATION CONFIRMED'}
            </span>
          </div>
        ) : (
          <button
            onClick={() => {
              setConfirmed(true)
              setAppState(prev => ({ ...prev, confirmed: true }))
            }}
            className={`flex h-14 w-full items-center justify-center rounded-2xl px-4 text-sm font-bold uppercase tracking-[0.08em] text-white ${ballotMode ? 'bg-blue-900' : 'bg-gray-900'}`}
          >
            {ballotMode ? 'SUBMIT BALLOT REQUEST' : 'CONFIRM RESERVATION'}
          </button>
        )}
      </div>

      {sheetOpen && (
        <div onClick={() => setActiveSlot(null)} className="absolute inset-0 z-20 bg-black/30" />
      )}

      {sheetOpen && (
        <div className="absolute inset-x-0 bottom-0 z-30 flex max-h-[76%] flex-col rounded-t-[24px] bg-white shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
          <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-gray-200" />
          <div className="mt-3 flex gap-2 px-5">
            {TABS.map(t => {
              const active = tab === t.key
              return (
                <button
                  key={t.key}
                  onClick={() => { setTab(t.key); setSearch('') }}
                  className={`h-8 flex-1 rounded-full text-[12px] font-semibold transition-colors ${active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex-1 overflow-y-auto px-5 pb-5">
            {tab === 'buddies' && (
              <>
                <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500">My Quick-Fill Groups</div>
                <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-100 px-3 py-3">
                  <span className="flex-1 text-sm font-medium text-gray-900">{QUICK_FILL_GROUP.label}</span>
                  <button
                    onClick={() => {
                      if (activeSlot === null) return
                      const open = slots.map((s, i) => s === null ? i : -1).filter(i => i >= 0)
                      const toAdd = QUICK_FILL_GROUP.members.filter(m => !slots.includes(m))
                      const next = [...slots]
                      const targets = [activeSlot, ...open.filter(i => i !== activeSlot)]
                      toAdd.forEach((m, i) => { if (targets[i] !== undefined) next[targets[i]] = m })
                      setSlots(next)
                      setActiveSlot(null)
                    }}
                    className="h-8 rounded-md bg-gray-900 px-3 text-[11px] font-bold text-white"
                  >
                    Fill Foursome
                  </button>
                </div>

                <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500">Individual Buddies</div>
                {BUDDIES.filter(b => !slots.includes(b.name)).map(buddy => (
                  <div key={buddy.name} className="flex items-center border-b border-gray-100 py-3">
                    <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-[11px] font-bold text-gray-700">
                      {buddy.initials}
                    </div>
                    <span className="flex-1 text-sm font-medium text-gray-900">{buddy.name}</span>
                    <button onClick={() => addPlayer(buddy.name)} className="text-sm font-semibold text-blue-600">
                      + Quick Add
                    </button>
                  </div>
                ))}
                {BUDDIES.filter(b => !slots.includes(b.name)).length === 0 && (
                  <div className="py-3 text-sm text-gray-500">All buddies have been added</div>
                )}
              </>
            )}

            {tab === 'roster' && (
              <>
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#9CA3AF" strokeWidth="1.5" /><path d="M16.5 16.5L21 21" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  <input
                    autoFocus
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search full club directory..."
                    className="flex-1 border-none bg-transparent text-sm text-gray-900 outline-none"
                  />
                </div>
                {search.length === 0 && (
                  <div className="py-8 text-center text-sm text-gray-500">Type a member's name above to view roster results.</div>
                )}
                {search.length > 0 && rosterAvailable.map(name => (
                  <div key={name} className="flex items-center justify-between border-b border-gray-100 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[11px] font-bold text-gray-700">
                        {name.split(' ').map(w => w[0]).join('')}
                      </div>
                      <span className="text-sm text-gray-900">{name}</span>
                    </div>
                    <button onClick={() => addPlayer(name)} className="h-7 rounded-md bg-gray-900 px-3 text-[11px] font-bold text-white">
                      + ADD
                    </button>
                  </div>
                ))}
                {search.length > 0 && rosterAvailable.length === 0 && (
                  <div className="py-6 text-center text-sm text-gray-500">No members found</div>
                )}
              </>
            )}

            {tab === 'guest' && (
              <>
                <input
                  value={guestName}
                  onChange={e => setGuestName(e.target.value)}
                  placeholder="Guest Name (Optional — Defaults to 'Guest')"
                  className="mb-3 h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none"
                />
                <input
                  value={guestEmail}
                  onChange={e => setGuestEmail(e.target.value)}
                  placeholder="Guest Email / GHIN Index (Optional)"
                  className="mb-4 h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none"
                />
                <button onClick={() => addPlayer(guestName.trim() || 'Guest')} className="h-11 w-full rounded-lg bg-gray-900 text-sm font-semibold text-white">
                  Add Guest to Slot
                </button>
              </>
            )}

            {tab === 'placeholder' && (
              <>
                <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500">Hold Slot As</div>
                {[
                  { text: 'TBD Member (Holds slot for booking restriction parameters)', value: 'TBD Member' },
                  { text: 'TBD Guest (Applies standard guest fee rate placeholders)', value: 'TBD Guest' },
                ].map(opt => (
                  <div key={opt.value} className="mb-2 flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-3">
                    <span className="flex-1 text-sm text-gray-700">{opt.text}</span>
                    <button onClick={() => addPlayer(opt.value)} className="h-7 rounded-md bg-gray-900 px-3 text-[11px] font-bold text-white">
                      + Add
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>

          <button aria-label="Cancel player selection" onClick={() => setActiveSlot(null)} className="mb-3 text-sm text-gray-500">
            Cancel
          </button>
        </div>
      )}

      <BottomNav active="teesheet" onNavigate={onNavigate} />
    </div>
  )
}

/* ─── Screen 4: Settings ───────────────────────────────────────────────────── */
function SettingsScreen({ onNavigate, appState, setAppState, onLogout, onOpenPlaceholder }: { onNavigate: (s: Screen) => void; appState: AppState; setAppState: Dispatch<SetStateAction<AppState>>; onLogout: () => void; onOpenPlaceholder: (title: string, detail: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [settingsSection, setSettingsSection] = useState<'main' | 'notifications'>('main')

  const openStaticPage = (path: string) => {
    window.open(path, '_blank', 'noopener,noreferrer')
  }

  const handlePhotoPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null
      if (!result) return
      setAppState(prev => ({ ...prev, profilePhotoUrl: result, profilePhoto: '📷' }))
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#3A3F4B] font-sans">
      <SignedInTopBar />

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-24">
        {settingsSection === 'notifications' ? (
          <>
            <div className="mb-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <button
                  aria-label="Go back to settings"
                  onClick={() => setSettingsSection('main')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <div>
                  <div className="text-[18px] font-semibold text-[#0F172A]">Notifications</div>
                  <div className="text-sm text-[#64748B]">Choose what updates you want to receive</div>
                </div>
              </div>

              {([
                {
                  key: 'announcements',
                  label: 'Club Announcements',
                  subtitle: 'Important updates from your club',
                },
                {
                  key: 'courseUpdates',
                  label: 'Course Conditions',
                  subtitle: 'Closures, maintenance, and weather notices',
                },
                {
                  key: 'promotions',
                  label: 'Promotions',
                  subtitle: 'Member offers and seasonal specials',
                },
                {
                  key: 'dining',
                  label: 'Dining & Events',
                  subtitle: 'Restaurant and event updates',
                },
              ] as { key: keyof NotificationPreferences; label: string; subtitle: string }[]).map(item => {
                const enabled = appState.notificationPreferences[item.key]

                return (
                  <button
                    key={item.key}
                    onClick={() => setAppState(prev => ({
                      ...prev,
                      notificationPreferences: {
                        ...prev.notificationPreferences,
                        [item.key]: !prev.notificationPreferences[item.key],
                      },
                    }))}
                    className="mb-2 flex w-full items-center gap-3 rounded-xl border border-gray-200 px-3 py-3 text-left"
                  >
                    <div className="flex-1">
                      <div className="text-[15px] font-semibold text-[#0F172A]">{item.label}</div>
                      <div className="text-sm text-[#64748B]">{item.subtitle}</div>
                    </div>
                    <div className={`relative h-6 w-11 rounded-full transition ${enabled ? 'bg-[#1F3356]' : 'bg-gray-300'}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
                    </div>
                  </button>
                )
              })}
            </div>

            
          </>
        ) : (
          <>
        <div className="mb-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              aria-label="Update profile photo"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#232D43] text-2xl text-white"
            >
              {appState.profilePhotoUrl ? (
                <img src={appState.profilePhotoUrl} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              )}
            </button>
            <div className="flex-1">
              <div className="text-[20px] font-semibold text-[#111827]">{appState.memberName}</div>
              <div className="mt-1 inline-flex rounded-full bg-[#1F3356] px-3 py-1 text-xs font-medium text-white">Member</div>
              <div className="mt-2 text-sm text-[#64748B]">Member ID: {appState.memberId}</div>
              <div className="text-sm text-[#64748B]">Member since: January 2024</div>
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoPick} />
        </div>

        <div className="mb-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between py-1">
            <div className="text-[16px] text-[#64748B]">Membership Type</div>
            <div className="text-[16px] font-medium text-[#0F172A]">Full Golf Member</div>
          </div>
          <div className="flex items-center justify-between py-1">
            <div className="text-[16px] text-[#64748B]">Renewal Date</div>
            <div className="text-[16px] font-medium text-[#0F172A]">January 1, 2027</div>
          </div>
          <div className="flex items-center justify-between py-1">
            <div className="text-[16px] text-[#64748B]">Status</div>
            <div className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-[#1E293B]">Active</div>
          </div>
        </div>

        {([
          {
            label: 'Edit Profile',
            subtitle: 'Update your personal information',
            onClick: () => fileInputRef.current?.click(),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="#475569" strokeWidth="1.8"/><path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/></svg>
            ),
          },
          {
            label: 'Notifications',
            subtitle: 'Manage notification preferences',
            onClick: () => setSettingsSection('notifications'),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M7 10a5 5 0 0110 0v4l1.5 2H5.5L7 14v-4z" stroke="#475569" strokeWidth="1.8" strokeLinejoin="round"/><path d="M10 18a2 2 0 004 0" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/></svg>
            ),
          },
          {
            label: 'Payment Methods',
            subtitle: 'Manage cards and billing',
            onClick: () => onOpenPlaceholder('Payment Methods', 'This placeholder will connect cards, invoices, and billing methods from Odoo accounting.'),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" stroke="#475569" strokeWidth="1.8"/><path d="M3 10h18" stroke="#475569" strokeWidth="1.8"/></svg>
            ),
          },
          {
            label: 'Preferences',
            subtitle: 'App settings and preferences',
            onClick: () => setAppState(prev => ({
              ...prev,
              appearanceSettings: {
                ...prev.appearanceSettings,
                theme: prev.appearanceSettings.theme === 'dark' ? 'light' : 'dark',
              },
            })),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="#475569" strokeWidth="1.8"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 01-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 01-2.8-2.8l.1-.1A1.6 1.6 0 004.6 15a1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1A1.6 1.6 0 004.6 9a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 012.8-2.8l.1.1a1.6 1.6 0 001.8.3h.1a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5h.1a1.6 1.6 0 001.8-.3l.1-.1a2 2 0 012.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8v.1a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z" stroke="#475569" strokeWidth="1.6"/></svg>
            ),
          },
          {
            label: 'Privacy Policy',
            subtitle: 'How your data is collected and used',
            onClick: () => openStaticPage('/privacy.html'),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 3h9l3 3v15H6V3z" stroke="#475569" strokeWidth="1.8" strokeLinejoin="round"/><path d="M15 3v3h3M9 11h6M9 15h6" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/></svg>
            ),
          },
          {
            label: 'Terms of Use',
            subtitle: 'Conditions for using ClubUnity',
            onClick: () => openStaticPage('/terms.html'),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="2" stroke="#475569" strokeWidth="1.8"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/></svg>
            ),
          },
          {
            label: 'Support',
            subtitle: 'Contact support and report an issue',
            onClick: () => openStaticPage('/support.html'),
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="#475569" strokeWidth="1.8"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 1.7-2.5 2.1-2.5 3.8" stroke="#475569" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="17" r="1" fill="#475569"/></svg>
            ),
          },
        ] as { label: string; subtitle: string; onClick: () => void; icon: JSX.Element }[]).map(item => (
          <button
            key={item.label}
            onClick={item.onClick}
            className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 text-left shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
              {item.icon}
            </div>
            <div className="flex-1">
              <div className="text-[18px] font-medium text-[#0F172A]">{item.label}</div>
              <div className="text-sm text-[#64748B]">{item.subtitle}</div>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        ))}
          </>
        )}

        {settingsSection === 'main' && (
          <button
            onClick={onLogout}
            className="mt-2 flex h-11 w-full items-center justify-center rounded-xl bg-[#1D2334] text-sm font-semibold text-white"
          >
            Log out
          </button>
        )}
      </div>

      <BottomNav active="settings" onNavigate={onNavigate} />
    </div>
  )
}

/* ─── Screen 5: Newsletter ───────────────────────────────────────────────────── */
function NewsletterScreen({ onNavigate, appState, setAppState }: { onNavigate: (s: Screen) => void; appState: AppState; setAppState: Dispatch<SetStateAction<AppState>> }) {
  const [openId, setOpenId] = useState<number | null>(null)

  const openArticle = NEWSLETTER_ISSUES.find(n => n.id === openId)

  if (openArticle) {
    return (
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-white font-sans">
        <SignedInTopBar />
        <div className="relative z-10 flex items-center justify-center border-b border-gray-100 px-5 py-4">
          <button aria-label="Go back to newsletter list" onClick={() => setOpenId(null)} className="absolute left-5 flex h-8 w-8 items-center justify-center rounded-full bg-transparent p-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <span className="text-lg font-bold text-gray-900">Newsletter</span>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 pb-24">
          <div className="mb-3 inline-block rounded px-2 py-1" style={{ background: openArticle.tagColor }}>
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white">{openArticle.tag}</span>
          </div>
          <div className="mb-3 text-[11px] text-gray-500">{openArticle.date} · {openArticle.readTime}</div>
          <h1 className="mb-4 text-[22px] font-bold leading-tight tracking-[-0.02em] text-gray-900">{openArticle.headline}</h1>
          <p className="mb-5 text-[15px] leading-7 text-gray-700">{openArticle.preview}</p>
          {openArticle.body.map((paragraph, index) => (
            <p key={`${openArticle.id}-${index}`} className={`text-[15px] leading-7 text-gray-700 ${index === openArticle.body.length - 1 ? '' : 'mb-5'}`}>
              {paragraph}
            </p>
          ))}
        </div>
        <BottomNav active="newsletter" onNavigate={onNavigate} />
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-white font-sans">
      <SignedInTopBar />
      <div className="relative z-10 flex items-center px-5 py-4">
        <span className="text-[22px] font-bold tracking-[-0.02em] text-gray-900">Newsletter</span>
        {NEWSLETTER_ISSUES.filter(n => n.unread).length > 0 && (
          <div className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] font-bold text-white">
            {NEWSLETTER_ISSUES.filter(n => n.unread).length}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3 pb-24">
        {NEWSLETTER_ISSUES.map((issue) => (
          <button
            key={issue.id}
            onClick={() => {
              setOpenId(issue.id)
              if (!appState.readArticleIds.includes(issue.id)) {
                setAppState(prev => ({ ...prev, readArticleIds: [...prev.readArticleIds, issue.id] }))
              }
            }}
            className="w-full border-b border-gray-100 py-4 text-left"
          >
            <div className="mb-2 flex items-center gap-2">
              <div className="inline-block rounded px-2 py-1" style={{ background: issue.tagColor }}>
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-white">{issue.tag}</span>
              </div>
              <span className="text-[11px] text-gray-500">{issue.date}</span>
              {!appState.readArticleIds.includes(issue.id) && issue.unread && <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-gray-900" />}
            </div>
            <div className="mb-2 text-base font-bold leading-5 text-gray-900">{issue.headline}</div>
            <div className="mb-3 text-sm leading-6 text-gray-600">{issue.preview}</div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-gray-500">{issue.readTime}</span>
              <span className="text-sm font-semibold text-gray-900">Read →</span>
            </div>
          </button>
        ))}

      </div>

      <BottomNav active="newsletter" onNavigate={onNavigate} />
    </div>
  )
}

/* ─── Root App ───────────────────────────────────────────────────────────────── */
export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [authState, setAuthState] = useState<AuthState>({ isAuthenticated: false, email: '', password: '' })
  const [appState, setAppState] = useState<AppState>(loadAppState)
  const [showLoginSuccess, setShowLoginSuccess] = useState(false)
  const [placeholderModal, setPlaceholderModal] = useState<PlaceholderModal | null>(null)

  const openPlaceholder = (title: string, detail: string) => {
    setPlaceholderModal({ title, detail })
  }

  useEffect(() => {
    saveAppState(appState)
  }, [appState])

  useEffect(() => {
    if (!authState.isAuthenticated || !authState.email) return

    const profiles = loadMemberProfiles()
    profiles[authState.email] = {
      memberName: appState.memberName,
      profilePhoto: appState.profilePhoto,
      profilePhotoUrl: appState.profilePhotoUrl,
    }
    saveMemberProfiles(profiles)
  }, [authState.isAuthenticated, authState.email, appState.memberName, appState.profilePhoto, appState.profilePhotoUrl])

  useEffect(() => {
    if (!showLoginSuccess) return
    const timer = window.setTimeout(() => setShowLoginSuccess(false), 1400)
    return () => window.clearTimeout(timer)
  }, [showLoginSuccess])

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const stateScreen = event.state?.screen as Screen | undefined

      if (!authState.isAuthenticated) {
        return
      }

      if (stateScreen) {
        setScreen(stateScreen)
        return
      }

      setScreen('home')
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [authState.isAuthenticated])

  useEffect(() => {
    if (!authState.isAuthenticated) return

    const currentStateScreen = window.history.state?.screen as Screen | undefined
    if (currentStateScreen !== screen) {
      window.history.pushState({ screen }, '')
    }
  }, [screen, authState.isAuthenticated])

  const handleLogin = () => {
    const normalizedEmail = authState.email.trim().toLowerCase()
    const derivedName = formatMemberNameFromEmail(normalizedEmail)
    const memberProfiles = loadMemberProfiles()
    const existingProfile = memberProfiles[normalizedEmail]

    setAuthState(prev => ({ ...prev, isAuthenticated: true, email: normalizedEmail }))

    if (existingProfile) {
      setAppState(prev => ({
        ...prev,
        memberName: existingProfile.memberName || derivedName,
        accountEmail: normalizedEmail,
        newsletterEmail: normalizedEmail,
        profilePhoto: existingProfile.profilePhoto || getInitials(existingProfile.memberName || derivedName),
        profilePhotoUrl: existingProfile.profilePhotoUrl,
      }))
    } else {
      const newProfile: MemberProfileRecord = {
        memberName: derivedName,
        profilePhoto: getInitials(derivedName),
        profilePhotoUrl: null,
      }

      memberProfiles[normalizedEmail] = newProfile
      saveMemberProfiles(memberProfiles)

      setAppState(prev => ({
        ...prev,
        memberName: newProfile.memberName,
        accountEmail: normalizedEmail,
        newsletterEmail: normalizedEmail,
        profilePhoto: newProfile.profilePhoto,
        profilePhotoUrl: newProfile.profilePhotoUrl,
      }))
    }

    setScreen('home')
    window.history.replaceState({ screen: 'home' }, '')
    setShowLoginSuccess(true)
  }

  const handleLogout = () => {
    setAuthState({ isAuthenticated: false, email: '', password: '' })
    setScreen('home')
    window.history.replaceState({}, '')
  }

  const handleNavigate = (nextScreen: Screen) => {
    if (!authState.isAuthenticated && nextScreen !== 'home') {
      return
    }
    setScreen(nextScreen)
  }

  if (!authState.isAuthenticated) {
    return (
      <div style={{
        minHeight: '100dvh',
        background: '#23283A',
        fontFamily: 'Inter, -apple-system, sans-serif',
      }}>
        <LoginScreen authState={authState} setAuthState={setAuthState} onLogin={handleLogin} />
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#3A3F4B',
      fontFamily: 'Inter, -apple-system, sans-serif',
    }}>
      {showLoginSuccess && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '24px', padding: '24px 24px 20px', boxShadow: '0 24px 60px rgba(0,0,0,0.2)', textAlign: 'center', minWidth: '240px', animation: 'clubunityPop 0.35s ease-out' }}>
            <div style={{ display: 'inline-flex', height: '48px', width: '48px', alignItems: 'center', justifyContent: 'center', borderRadius: '999px', background: '#111827', color: '#fff', fontSize: '24px', marginBottom: '12px' }}>✓</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>Login successful</div>
            <div style={{ marginTop: '6px', fontSize: '14px', color: '#6B7280' }}>Welcome back to ClubUnity.</div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes clubunityPop {
          0% { opacity: 0; transform: scale(0.94) translateY(8px); }
          60% { opacity: 1; transform: scale(1.02) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
      {screen === 'home'       && <HomeScreen       onNavigate={handleNavigate} appState={appState} setAppState={setAppState} onOpenPlaceholder={openPlaceholder} />}
      {screen === 'teesheet'   && <TeeSheetScreen   onNavigate={handleNavigate} appState={appState} setAppState={setAppState} />}
      {screen === 'checkout'   && <CheckoutScreen   onNavigate={handleNavigate} appState={appState} setAppState={setAppState} />}
      {screen === 'newsletter' && <NewsletterScreen onNavigate={handleNavigate} appState={appState} setAppState={setAppState} />}
      {screen === 'settings'   && <SettingsScreen   onNavigate={handleNavigate} appState={appState} setAppState={setAppState} onLogout={handleLogout} onOpenPlaceholder={openPlaceholder} />}

      {placeholderModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 70, padding: '20px' }}>
          <div style={{ width: '100%', maxWidth: '420px', background: '#fff', borderRadius: '18px', border: '1px solid #E5E7EB', padding: '18px' }}>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#111827' }}>{placeholderModal.title}</div>
            <div style={{ marginTop: '8px', fontSize: '14px', lineHeight: '22px', color: '#4B5563' }}>{placeholderModal.detail}</div>
            <div style={{ marginTop: '14px', borderTop: '1px solid #E5E7EB', paddingTop: '12px', fontSize: '12px', color: '#6B7280' }}>
              Backend placeholder for next phase (Odoo integration).
            </div>
            <button onClick={() => setPlaceholderModal(null)} className="cu-primary-button mt-4 flex w-full items-center justify-center text-[14px]">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
