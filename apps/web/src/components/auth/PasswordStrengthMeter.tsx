export interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const criteriaMet = [hasMinLength, hasUppercase, hasLowercase, hasNumber].filter(Boolean).length;
  const percentage = (criteriaMet / 4) * 100;

  const getStrengthColor = () => {
    if (criteriaMet <= 1) return "var(--color-status-error-text)";
    if (criteriaMet === 2 || criteriaMet === 3) return "var(--color-status-warning-text)";
    return "var(--color-status-success-text)";
  };

  const getStrengthLabel = () => {
    if (!password) return "";
    if (criteriaMet <= 1) return "Weak";
    if (criteriaMet === 2) return "Fair";
    if (criteriaMet === 3) return "Good";
    return "Strong (Meets AWS Cognito Requirements)";
  };

  if (!password) return null;

  return (
    <div style={{ marginTop: "6px", fontSize: "0.78rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "4px",
          color: getStrengthColor(),
          fontWeight: 600,
        }}
      >
        <span>Password Strength</span>
        <span>{getStrengthLabel()}</span>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          width: "100%",
          height: "4px",
          backgroundColor: "var(--color-border-subtle)",
          borderRadius: "var(--radius-full)",
          overflow: "hidden",
          marginBottom: "8px",
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            backgroundColor: getStrengthColor(),
            transition: "width 0.25s ease, background-color 0.25s ease",
          }}
        />
      </div>

      {/* Criteria Checklist */}
      <ul
        style={{
          margin: 0,
          paddingLeft: "16px",
          color: "var(--color-text-muted)",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2px 8px",
          fontSize: "0.75rem",
        }}
      >
        <li style={{ color: hasMinLength ? "var(--color-status-success-text)" : undefined }}>
          8+ characters
        </li>
        <li style={{ color: hasUppercase ? "var(--color-status-success-text)" : undefined }}>
          1 uppercase letter
        </li>
        <li style={{ color: hasLowercase ? "var(--color-status-success-text)" : undefined }}>
          1 lowercase letter
        </li>
        <li style={{ color: hasNumber ? "var(--color-status-success-text)" : undefined }}>
          1 number
        </li>
      </ul>
    </div>
  );
}
