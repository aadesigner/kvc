/**
 * Mileage severity colors for gauges / badges — homepage kvd tokens only.
 * Thresholds are in **km** (canonical report unit; miles are display-only).
 */
export function mileageColor(km: number): { bar: string; dot: string; text: string } {
  if (km < 80_000) {
    return {
      bar: "bg-[var(--green)]",
      dot: "bg-[var(--green)] ring-[var(--green)]/25",
      text: "text-[var(--green-d)]",
    };
  }
  if (km < 140_000) {
    return {
      bar: "bg-[var(--blue)]",
      dot: "bg-[var(--blue)] ring-[var(--blue)]/25",
      text: "text-[var(--blue-d)]",
    };
  }
  if (km < 180_000) {
    return {
      bar: "bg-[var(--amber)]",
      dot: "bg-[var(--amber)] ring-[var(--amber)]/30",
      text: "text-[#8A5A00]",
    };
  }
  if (km < 240_000) {
    return {
      bar: "bg-[#E8890C]",
      dot: "bg-[#E8890C] ring-[#E8890C]/25",
      text: "text-[#8A5A00]",
    };
  }
  if (km < 275_000) {
    return {
      bar: "bg-[var(--violet)]",
      dot: "bg-[var(--violet)] ring-[var(--violet)]/25",
      text: "text-[var(--violet)]",
    };
  }
  return {
    bar: "bg-[var(--red)]",
    dot: "bg-[var(--red)] ring-[var(--red)]/25",
    text: "text-[var(--red-d)]",
  };
}
