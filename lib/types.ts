export type Category = 'study' | 'work' | 'health' | 'creative' | 'home';
export type Duration = '30m' | '1h' | '2h' | '3h+';
export type TaskEnergy = 'low' | 'medium' | 'high';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'any';

export type Task = {
  id: string;
  title: string;
  category: Category;
  priority: 1 | 2 | 3 | 4 | 5;
  duration: Duration;
  energy: TaskEnergy;
  /** YYYY-MM-DD */
  deadline?: string;
  timeOfDay: TimeOfDay;
  createdAt: string;
  done?: boolean;
};

export type CheckInEnergy = 'low' | 'okay' | 'high';
export type FreeTime = 'short' | 'half' | 'full';
export type Mood = 'focused' | 'stressed' | 'lazy' | 'motivated';

export type CheckIn = { energy: CheckInEnergy; freeTime: FreeTime; mood: Mood };

export type PlanItem = {
  id: string;
  kind: 'main' | 'side' | 'review';
  taskId?: string;
  /** minutes after local midnight */
  start: number;
  minutes: number;
};

export type Outcome = 'done' | 'partly' | 'missed';
export type MissReason = 'no-time' | 'low-energy' | 'forgot' | 'didnt-want';

export type DayRecord = {
  /** YYYY-MM-DD */
  date: string;
  checkIn: CheckIn;
  mainTaskId: string;
  sideTaskIds: string[];
  reasons: string[];
  respinUsed: boolean;
  rejectedTaskIds: string[];
  plan: PlanItem[];
  sideDone: string[];
  outcome?: Outcome;
  missReason?: MissReason;
  completedAt?: string;
};

export type Clock = { hour: number; minute: number };

export type Settings = {
  name: string;
  morning: Clock;
  evening: Clock;
  onboarded: boolean;
  notificationsEnabled: boolean;
};
