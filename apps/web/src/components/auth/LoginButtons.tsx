export interface LoginButtonsProps {
  onLogin: (provider?: "Google") => void;
  disabled?: boolean;
}

export function LoginButtons({ onLogin, disabled = false }: LoginButtonsProps) {
  return (
    <>
      <button
        type="button"
        className="btn-primary"
        disabled={disabled}
        onClick={() => void onLogin("Google")}
      >
        Continue with Google
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => void onLogin()}
      >
        Sign in with Email
      </button>
    </>
  );
}
