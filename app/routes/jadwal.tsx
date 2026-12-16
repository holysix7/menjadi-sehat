import { PageHeader } from "@/components/molecules";
import { ExerciseList, WeeklySchedule } from "@/components/organisms";
import { useAppContext } from "@/hooks/use-app-context";
import { useEditPlan } from "@/hooks/use-workout";
import { weekdayIndex } from "@/lib/date";
import { latestVersion } from "@/lib/plan";

export const meta = () => [{ title: "Jadwal | Menjadi Sehat" }];

export default function Jadwal() {
  const { workout, today } = useAppContext();
  const editPlan = useEditPlan(today);
  const { week, exercises } = latestVersion(workout);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Jadwal"
        description="Perubahan langsung tersimpan dan berlaku mulai hari ini. Riwayat hari sebelumnya tetap."
      />
      <WeeklySchedule
        week={week}
        todayIndex={weekdayIndex(today)}
        onChange={(index, patch) =>
          editPlan((v) => ({ ...v, week: v.week.map((day, i) => (i === index ? { ...day, ...patch } : day)) }))
        }
      />
      <div>
        <h2 className="text-xl font-extrabold tracking-tight">Latihan otot</h2>
        <p className="text-muted mt-1 mb-3">Isi satu putaran. Dipakai di semua hari otot.</p>
        <ExerciseList
          exercises={exercises}
          onChange={(change) => editPlan((v) => ({ ...v, exercises: change(v.exercises) }))}
        />
      </div>
    </div>
  );
}
