import fs from 'fs'
import path from 'path'

export interface Appointment {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  age?: string
  injuryType?: string
  doctor: string
  preferredDate: string
  preferredTime?: string
  service: string
  message?: string
  status: 'pending' | 'confirmed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

const DATA_DIR = path.join(process.cwd(), 'src', 'lib', 'data')
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Initialize appointments file if it doesn't exist
if (!fs.existsSync(APPOINTMENTS_FILE)) {
  fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify([], null, 2))
}

function readAppointments(): Appointment[] {
  try {
    const data = fs.readFileSync(APPOINTMENTS_FILE, 'utf-8')
    return JSON.parse(data) as Appointment[]
  } catch {
    return []
  }
}

function writeAppointments(appointments: Appointment[]): void {
  fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify(appointments, null, 2))
}

export function getAllAppointments(): Appointment[] {
  return readAppointments()
}

export function getAppointmentById(id: string): Appointment | undefined {
  return readAppointments().find((a) => a.id === id)
}

export function checkAvailability(
  doctor: string,
  date: string,
  time?: string
): { available: boolean; conflictingAppointment?: Appointment } {
  const appointments = readAppointments()

  // Check for confirmed or pending appointments for the same doctor, date, and time
  const conflict = appointments.find(
    (a) =>
      a.doctor === doctor &&
      a.preferredDate === date &&
      (!time || a.preferredTime === time) &&
      (a.status === 'pending' || a.status === 'confirmed')
  )

  return {
    available: !conflict,
    conflictingAppointment: conflict,
  }
}

export function createAppointment(data: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Appointment {
  const appointments = readAppointments()

  // Check availability before creating
  const availability = checkAvailability(data.doctor, data.preferredDate, data.preferredTime)
  if (!availability.available) {
    throw new Error('This time slot is already booked')
  }

  const newAppointment: Appointment = {
    ...data,
    id: `apt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  appointments.push(newAppointment)
  writeAppointments(appointments)

  return newAppointment
}

export function updateAppointmentStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'cancelled'
): Appointment | undefined {
  const appointments = readAppointments()
  const index = appointments.findIndex((a) => a.id === id)

  if (index === -1) return undefined

  appointments[index] = {
    ...appointments[index],
    status,
    updatedAt: new Date().toISOString(),
  }

  writeAppointments(appointments)
  return appointments[index]
}

export function getAppointmentsByDoctor(doctor: string): Appointment[] {
  return readAppointments().filter((a) => a.doctor === doctor)
}

export function getAppointmentsByDate(date: string): Appointment[] {
  return readAppointments().filter((a) => a.preferredDate === date)
}