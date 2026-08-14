// TODO: replace these mock arrays with Supabase queries once the backend is wired up.

export const DATE_STRIP = [
  { day: 'SUN', date: '18' },
  { day: 'MON', date: '19' },
  { day: 'MON', date: '20' },
  { day: 'TUE', date: '21' },
  { day: 'WED', date: '22' },
  { day: 'THU', date: '23' },
  { day: 'FRI', date: '24' },
]

export const TIME_SLOTS = [
  { time: '7:30 AM', label: '4 Slots Open', open: true },
  { time: '8:00 AM', label: '4 Slots Open', open: true },
  { time: '8:10 AM', label: '3 Slots Open', open: true },
  { time: '8:40 AM', label: '2 Slots Open', open: true },
  { time: '9:00 AM', label: 'Fully Booked', open: false },
]

export const ROSTER_MEMBERS = ['Jane Smith', 'Robert Chen', 'Michael Torres', 'Sarah Williams', 'David Park']

export const BUDDIES = [
  { name: 'Tom Watson', initials: 'TW' },
  { name: 'Craig Stadler', initials: 'CS' },
  { name: 'Ben Crenshaw', initials: 'BC' },
]

export const QUICK_FILL_GROUP = {
  label: 'Saturday Regulars (Tom, Bob, Jane)',
  members: ['Tom Watson', 'Craig Stadler', 'Ben Crenshaw'],
}

export const NEWSLETTER_ISSUES = [
  {
    id: 1,
    tag: 'LATEST ISSUE',
    tagColor: '#111827',
    date: 'July 2025',
    headline: 'Summer Tournament Results & Championship Preview',
    preview: 'John Miller claims the Club Championship title in a dramatic playoff. Full results, photos, and what to expect at the Member-Guest next month.',
    readTime: '5 min read',
    unread: true,
    body: [
      'The championship final was decided on the 18th hole after a back-and-forth match that kept the clubhouse buzzing until sunset.',
      'Members can expect a full photo gallery, leaderboard updates, and a preview of the upcoming Member-Guest event during the first weekend in August.',
      'The club will also be hosting a welcome reception for all participants and their guests following the opening round.',
    ],
  },
  {
    id: 2,
    tag: 'COURSE UPDATE',
    tagColor: '#059669',
    date: 'June 2025',
    headline: '#7 Green Renovation Complete — Course Back to Full 18',
    preview: 'After six weeks of reconstruction, the signature par-3 seventh is open. The new bentgrass surface and revised bunker placement are receiving rave reviews.',
    readTime: '3 min read',
    unread: false,
    body: [
      'The renovated seventh green is now fully open with a refreshed slope and improved drainage for faster play after heavy summer rain.',
      'Course maintenance has also widened the landing area on the right side of the fairway to improve the playing experience for members of all skill levels.',
      'Please note the new tee markers are in place and will remain through the end of the season.',
    ],
  },
  {
    id: 3,
    tag: 'PRO SHOP',
    tagColor: '#2563EB',
    date: 'June 2025',
    headline: 'Mid-Season Equipment Sale — Up to 30% Off Select Clubs',
    preview: 'Head Pro David Kane shares his top picks from the summer sale. New TaylorMade and Titleist lines are in stock through July 31.',
    readTime: '2 min read',
    unread: false,
    body: [
      'The pro shop is featuring a curated selection of irons, wedges, and drivers with limited-time savings through the final week of July.',
      'Head Pro David Kane recommends the updated blade lineup for players looking for more control around the green and improved feel through the turf.',
      'Members are encouraged to stop by early for the best selection before the promotion closes.',
    ],
  },
  {
    id: 4,
    tag: 'DINING',
    tagColor: '#D97706',
    date: 'May 2025',
    headline: 'New Summer Menu Launches in the Grille Room',
    preview: 'Executive Chef Maria Reyes introduces the club\'s seasonal menu, featuring locally-sourced seafood and a refreshed craft cocktail list on the terrace.',
    readTime: '2 min read',
    unread: false,
    body: [
      'The new summer menu highlights fresh local seafood, lighter salads, and seasonal desserts designed for patio dining and evening gatherings.',
      'Guests will also find a refreshed cocktail list featuring citrus-forward spritzes and house-made mocktails with club-inspired flavors.',
      'Reservations are recommended for terrace seating during the weekend lunch rush.',
    ],
  },
  {
    id: 5,
    tag: 'ANNOUNCEMENTS',
    tagColor: '#7C3AED',
    date: 'May 2025',
    headline: 'Annual Membership Meeting — Saturday August 9',
    preview: 'The Board invites all members to the annual meeting. Key agenda items include the 2026 capital improvements plan and proposed handicap system updates.',
    readTime: '4 min read',
    unread: false,
    body: [
      'The annual meeting will cover proposed capital improvements, fleet updates for the course maintenance team, and the latest draft of the handicap policy review.',
      'A brief Q&A session will follow the formal agenda, and members will receive a summary of key decisions by email the following week.',
      'Please RSVP through the member portal if you plan to attend in person.',
    ],
  },
]
