import { promises as fs } from 'fs'
import path from 'path'

export const TIME_SLOTS = [
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const

export type Booking = {
  id: string
  doctor: string
  date: string
  time: string
  firstName: string
  lastName: string
  phone: string
  email: string
  age?: string
  injuryType?: string
  service: string
  message?: string
  createdAt: string
}

const DATA_DIR = path.join(process.cwd(), '.data')
const DATA_FILE = path.join(DATA_DIR, 'bookings.json')

// Serialize read-modify-write cycles within this process so two concurrent
// requests cannot both see a slot as free and claim it.
let writeQueue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task)
  writeQueue = run.catch(() => undefined)
  return run
}

async function readAll(): Promise<Booking[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Booking[]) : []
  } catch {
    return []
  }
}

async function writeAll(bookings: Booking[]) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(DATA_FILE, JSON.stringify(bookings, null, 2), 'utf8')
}

export function slotKey(doctor: string, date: string, time: string) {
  return `${doctor}|${date}|${time}`
}

export async function getBookedSlots(doctor: string, date: string): Promise<string[]> {
  const all = await readAll()
  return all
    .filter((b) => b.doctor === doctor && b.date === date)
    .map((b) => b.time)
}

/** Returns the created booking, or null when the slot is already taken. */
export async function createBookingIfFree(
  booking: Booking
): Promise<{ ok: true; booking: Booking } | { ok: false; reason: 'taken' }> {
  return enqueue(async () => {
    const all = await readAll()
    const target = slotKey(booking.doctor, booking.date, booking.time)
    const clash = all.some((b) => slotKey(b.doctor, b.date, b.time) === target)
    if (clash) return { ok: false as const, reason: 'taken' as const }
    all.push(booking)
    await writeAll(all)
    return { ok: true as const, booking }
  })
}
