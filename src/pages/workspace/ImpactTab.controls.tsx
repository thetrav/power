import { Button } from "@/components/ui/button";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface ImpactControlsProps {
  selectedMonth: number;
  selectedWeek: number;
  onMonthChange: (month: number) => void;
  onWeekChange: (week: number) => void;
  maxWeeks?: number;
}

export function ImpactControls({
  selectedMonth,
  selectedWeek,
  onMonthChange,
  onWeekChange,
  maxWeeks = 4,
}: ImpactControlsProps) {
  return (
    <>
      <div className="flex justify-center gap-2">
        {MONTHS.map((month, idx) => (
          <Button
            key={month}
            variant={selectedMonth === idx ? "default" : "outline"}
            size="sm"
            onClick={() => onMonthChange(idx)}
          >
            {month}
          </Button>
        ))}
      </div>

      <div className="flex justify-center gap-2">
        {Array.from({ length: maxWeeks }, (_, idx) => (
          <Button
            key={idx}
            variant={selectedWeek === idx ? "default" : "outline"}
            size="sm"
            onClick={() => onWeekChange(idx)}
          >
            Week {idx + 1}
          </Button>
        ))}
      </div>
    </>
  );
}