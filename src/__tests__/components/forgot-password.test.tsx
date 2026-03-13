import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ForgotPasswordPage from "@/app/(auth)/forgot-password/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const mockResetPassword = vi.fn();
vi.mock("@/lib/services/auth-service", () => ({
  resetPassword: (...args: unknown[]) => mockResetPassword(...args),
}));

vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: () => ({
    locale: "en",
    setLocale: vi.fn(),
    t: (key: string) => key,
  }),
}));

const mockPasswordResetLimit = vi.fn();
vi.mock("@/lib/utils/rate-limiter", () => ({
  RateLimits: { passwordReset: () => mockPasswordResetLimit() },
  resetRateLimit: vi.fn(),
}));

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPasswordResetLimit.mockReturnValue({ allowed: true });
    mockResetPassword.mockResolvedValue({ error: null });
  });

  it("renders email field and submit button", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "forgotPasswordButton" })).toBeInTheDocument();
  });

  it("renders back to login link", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByText("forgotPasswordBack")).toBeInTheDocument();
  });

  it("submits and shows success message", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");
    await user.click(screen.getByRole("button", { name: "forgotPasswordButton" }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith("test@example.com");
      expect(screen.getByText("forgotPasswordSuccess")).toBeInTheDocument();
    });
  });

  it("displays error on failure", async () => {
    mockResetPassword.mockResolvedValue({
      error: { message: "User not found" },
    });

    const user = userEvent.setup();
    render(<ForgotPasswordPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "bad@example.com");
    await user.click(screen.getByRole("button", { name: "forgotPasswordButton" }));

    await waitFor(() => {
      expect(screen.getByText("User not found")).toBeInTheDocument();
    });
  });

  it("shows rate limit error", async () => {
    mockPasswordResetLimit.mockReturnValue({ allowed: false, retryAfterMs: 45000 });

    const user = userEvent.setup();
    render(<ForgotPasswordPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");
    await user.click(screen.getByRole("button", { name: "forgotPasswordButton" }));

    await waitFor(() => {
      expect(screen.getByText(/Too many attempts/)).toBeInTheDocument();
    });
    expect(mockResetPassword).not.toHaveBeenCalled();
  });
});
