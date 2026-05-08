import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type RunType = "easy" | "moderate" | "hard";

export interface Workout {
  id: string;
  date: string;
  distance: number;
  duration: number;
  type: RunType;
  notes?: string;
}

interface WorkoutsContextValue {
  workouts: Workout[];
  addWorkout: (w: Omit<Workout, "id">) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  loading: boolean;
}

const WorkoutsContext = createContext<WorkoutsContextValue | null>(null);

const STORAGE_KEY = "@runstart_workouts";

export function WorkoutsProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setWorkouts(JSON.parse(raw) as Workout[]);
      })
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback(async (updated: Workout[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setWorkouts(updated);
  }, []);

  const addWorkout = useCallback(
    async (w: Omit<Workout, "id">) => {
      const newWorkout: Workout = {
        ...w,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      };
      const updated = [newWorkout, ...workouts];
      await persist(updated);
    },
    [workouts, persist]
  );

  const deleteWorkout = useCallback(
    async (id: string) => {
      const updated = workouts.filter((w) => w.id !== id);
      await persist(updated);
    },
    [workouts, persist]
  );

  return (
    <WorkoutsContext.Provider
      value={{ workouts, addWorkout, deleteWorkout, loading }}
    >
      {children}
    </WorkoutsContext.Provider>
  );
}

export function useWorkouts() {
  const ctx = useContext(WorkoutsContext);
  if (!ctx) throw new Error("useWorkouts must be used within WorkoutsProvider");
  return ctx;
}
