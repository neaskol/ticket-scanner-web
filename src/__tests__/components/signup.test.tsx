import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignupPage from "@/app/(auth)/signup/page";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockSignUp = vi.fn();
vi.mock("@/lib/services/auth-service", () => ({
  signUp: (...args: unknown[]) => mockSignUp(...args),
}));

vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: () => ({
    locale: "en",
    setLocale: vi.fn(),
    t: (key: string) => key,
  }),
}));

const mockSignupLimit = vi.fn();
vi.mock("@/lib/utils/rate-limiter", () => ({
  RateLimits: { signup: () => mockSignupLimit() },
  resetRateLimit: vi.fn(),
}));

// Mock PasswordStrengthBar
vi.mock("@/components/ui/password-strength-bar", () => ({
  PasswordStrengthBar: () => <div data-testid="password-strength" />,
}));

describe("SignupPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignupLimit.mockReturnValue({ allowed: true });
    mockSignUp.mockResolvedValue({ error: null });
  });

  it("renders signup form with all fields", () => {
    render(<SignupPage />);
    expect(screen.getByPlaceholderText("John Doe")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText("••••••••")).toHaveLength(2);
  });

  it("renders organization choice buttons", () => {
    render(<SignupPage />);
    expect(screen.getByText("signupOrgJoin")).toBeInTheDocument();
    expect(screen.getByText("signupOrgCreate")).toBeInTheDocument();
    expect(screen.getByText("signupOrgPersonal")).toBeInTheDocument();
  });

  it("shows password mismatch error", async () => {
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByPlaceholderText("John Doe"), "Test User");
    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");

    const passwordFields = screen.getAllByPlaceholderText("••••••••");
    await user.type(passwordFields[0], "password123");
    await user.type(passwordFields[1], "different123");

    await user.click(screen.getByRole("button", { name: "signupButton" }));

    await waitFor(() => {
      expect(screen.getByText("profilePasswordMismatch")).toBeInTheDocument();
    });
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it("shows success message after signup", async () => {
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByPlaceholderText("John Doe"), "Test User");
    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");

    const passwordFields = screen.getAllByPlaceholderText("••••••••");
    await user.type(passwordFields[0], "password123");
    await user.type(passwordFields[1], "password123");

    await user.click(screen.getByRole("button", { name: "signupButton" }));

    await waitFor(() => {
      expect(screen.getByText("authCheckEmail")).toBeInTheDocument();
    });
  });

  it("shows rate limit error", async () => {
    mockSignupLimit.mockReturnValue({ allowed: false, retryAfterMs: 30000 });

    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByPlaceholderText("John Doe"), "Test User");
    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");

    const passwordFields = screen.getAllByPlaceholderText("••••••••");
    await user.type(passwordFields[0], "password123");
    await user.type(passwordFields[1], "password123");

    await user.click(screen.getByRole("button", { name: "signupButton" }));

    await waitFor(() => {
      expect(screen.getByText(/Too many attempts/)).toBeInTheDocument();
    });
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it("shows invite code field when 'join' org is selected", async () => {
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.click(screen.getByText("signupOrgJoin"));

    expect(screen.getByPlaceholderText("signupInviteCodeHint")).toBeInTheDocument();
  });

  it("shows org name field when 'create' org is selected", async () => {
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.click(screen.getByText("signupOrgCreate"));

    expect(screen.getByPlaceholderText("signupOrgNameHint")).toBeInTheDocument();
  });
});
