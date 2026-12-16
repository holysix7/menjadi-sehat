import { TextInput } from "@/components/atoms";
import { Segmented, type SegmentedOption, Stepper } from "@/components/molecules";
import { ACTIVITY, type ActivityType, type CardioTarget } from "@/lib/plan";
import type { DayEditorProps } from "./weekly-schedule.props";

const TYPES: Array<SegmentedOption<ActivityType>> = [
  { value: "kardio", label: ACTIVITY.kardio.label },
  { value: "otot", label: ACTIVITY.otot.label },
  { value: "istirahat", label: ACTIVITY.istirahat.label },
];

const TARGETS: Array<SegmentedOption<CardioTarget>> = [
  { value: "durasi", label: "Durasi" },
  { value: "jarak", label: "Jarak" },
];

const LABEL = "mb-1 block font-semibold text-muted text-sm";

export const DayEditor = ({ name, day, onChange }: DayEditorProps) => (
  <div className="space-y-4 px-4 pt-1 pb-5">
    <Segmented
      label={`Jenis latihan ${name}`}
      options={TYPES}
      value={day.type}
      onChange={(type) => onChange({ type })}
    />
    {day.type === "kardio" && (
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-44 flex-1">
          <span className={LABEL}>Nama kegiatan</span>
          <TextInput
            aria-label="Nama kegiatan"
            maxLength={40}
            value={day.cardioName}
            onCommit={(cardioName) => onChange({ cardioName })}
          />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="w-40">
            <span className={LABEL}>Target</span>
            <Segmented
              label={`Target kardio ${name}`}
              options={TARGETS}
              value={day.cardioTarget}
              onChange={(cardioTarget) => onChange({ cardioTarget })}
            />
          </div>
          {day.cardioTarget === "jarak" ? (
            <Stepper
              label="jarak"
              suffix="km"
              min={0.5}
              max={100}
              step={0.5}
              value={day.km}
              onChange={(km) => onChange({ km })}
            />
          ) : (
            <Stepper
              label="durasi"
              suffix="menit"
              max={300}
              step={5}
              value={day.minutes}
              onChange={(minutes) => onChange({ minutes })}
            />
          )}
        </div>
      </div>
    )}
    {day.type === "otot" && (
      <div>
        <span className={LABEL}>Jumlah putaran</span>
        <Stepper
          label="putaran"
          suffix="putaran"
          max={10}
          value={day.rounds}
          onChange={(rounds) => onChange({ rounds })}
        />
      </div>
    )}
  </div>
);
