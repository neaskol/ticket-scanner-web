"use client";

interface PasswordStrengthBarProps {
  password: string;
}

function getStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

const COLORS = ["#C44536", "#D4A15E", "#D4A15E", "#3D8B5F"];
const LABELS: Record<string, string[]> = {
  fr: ["Faible", "Moyen", "Bon", "Fort"],
  en: ["Weak", "Fair", "Good", "Strong"],
  es: ["Débil", "Regular", "Bueno", "Fuerte"],
};

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  const strength = getStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: i < strength ? COLORS[strength - 1] : "rgba(0,0,0,0.1)",
            }}
          />
        ))}
      </div>
      <p
        className="text-[10px] font-medium"
        style={{ color: COLORS[strength - 1] }}
      >
        {LABELS.fr[strength - 1]}
      </p>
    </div>
  );
}
