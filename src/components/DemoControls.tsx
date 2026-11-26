import type { SimulationMode } from "../types";

const OPTIONS: readonly { value: SimulationMode; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "slow", label: "Slow (3 s)" },
  { value: "error", label: "Error" },
  { value: "empty", label: "No data" },
];

export function DemoControls({
  mode,
  onChange,
}: {
  mode: SimulationMode;
  onChange: (mode: SimulationMode) => void;
}) {
  return (
    <fieldset className="demo-controls">
      <legend>Simulate the data service</legend>
      {OPTIONS.map((option) => (
        <label key={option.value} className="radio">
          <input
            type="radio"
            name="simulation"
            value={option.value}
            checked={mode === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
