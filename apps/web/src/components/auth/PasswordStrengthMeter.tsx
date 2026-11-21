import { Check, X, ShieldCheck } from "lucide-react";

export interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const hasMinLength = password.length >= 12;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  const criteriaMet = [
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSymbol,
  ].filter(Boolean).length;

  const getStrengthLabel = () => {
    if (!password) return "";
    if (criteriaMet <= 2) return "Weak";
    if (criteriaMet === 3) return "Fair";
    if (criteriaMet === 4) return "Good";
    return "Strong (Meets AWS Cognito Requirements)";
  };

  const segments = [
    { active: criteriaMet >= 1 },
    { active: criteriaMet >= 2 },
    { active: criteriaMet >= 3 },
    { active: criteriaMet >= 4 },
    { active: criteriaMet >= 5 },
  ];

  const getSegmentColor = (index: number) => {
    if (!segments[index]?.active) return "bg-white/10";
    if (criteriaMet <= 2) return "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]";
    if (criteriaMet === 3) return "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]";
    if (criteriaMet === 4) return "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]";
    return "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]";
  };

  const getLabelColor = () => {
    if (criteriaMet <= 2) return "text-red-400";
    if (criteriaMet === 3 || criteriaMet === 4) return "text-amber-400";
    return "text-emerald-400";
  };

  if (!password) return null;

  const criteria = [
    { met: hasMinLength, label: "12+ characters" },
    { met: hasUppercase, label: "1 uppercase letter" },
    { met: hasLowercase, label: "1 lowercase letter" },
    { met: hasNumber, label: "1 number" },
    { met: hasSymbol, label: "1 special symbol" },
  ];

  return (
    <div className="mt-3 space-y-2.5">
      {/* Strength Bar & Label */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">Password Strength</span>
        <span className={`text-xs font-semibold ${getLabelColor()} inline-flex items-center gap-1`}>
          {criteriaMet === 5 && <ShieldCheck className="w-3 h-3" />}
          {getStrengthLabel()}
        </span>
      </div>

      {/* 5-Segment Glowing Bar */}
      <div className="flex gap-1.5">
        {segments.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${getSegmentColor(i)}`}
          />
        ))}
      </div>

      {/* Criteria Checklist */}
      <div
        className="gap-x-3 gap-y-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}
      >
        {criteria.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-1.5 text-[11px] transition-colors duration-200 ${
              item.met ? "text-emerald-400" : "text-muted"
            }`}
          >
            {item.met ? (
              <Check className="w-3 h-3 shrink-0" />
            ) : (
              <X className="w-3 h-3 shrink-0 opacity-40" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
