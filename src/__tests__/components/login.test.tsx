import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/(auth)/login/page";

// Mock next/navigation
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// Mock auth service
const mockSignIn = vi.fn();
vi.mock("@/lib/services/auth-service", () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
}));

// Mock auth store
vi.mock("@/lib/stores/auth-store", () => ({
  useAuthStore: () => ({ user: null }),
}));

// Mock i18n — return the key as-is
vi.mock("@/lib/i18n/use-locale", () => ({
  useLocale: () => ({
    locale: "en",
    setLocale: vi.fn(),
    t: (key: string) => key,
  }),
}));

// Mock rate limiter
const mockLoginLimit = vi.fn();
vi.mock("@/lib/utils/rate-limiter", () => ({
  RateLimits: { login: () => mockLoginLimit() },
  resetRateLimit: vi.fn(),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLoginLimit.mockReturnValue({ allowed: true });
    mockSignIn.mockResolvedValue({ error: null });
  });

  it("renders login form with email and password fields", () => {
    render(<LoginPage />);
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
  });

  it("renders login button", () => {
    render(<LoginPage />);
    expect(screen.getByRole("button", { name: "loginButton" })).toBeInTheDocument();
  });

  it("renders signup link", () => {
    render(<LoginPage />);
    expect(screen.getByText("loginSignupLink")).toBeInTheDocument();
  });

  it("submits form and redirects on success", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "password123");
    await user.click(screen.getByRole("button", { name: "loginButton" }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("test@example.com", "password123");
      expect(mockPush).toHaveBeenCalledWith("/scanner");
    });
  });

  it("displays error on failed login", async () => {
    mockSignIn.mockResolvedValue({
      error: { message: "Invalid credentials" },
    });

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "wrong");
    await user.click(screen.getByRole("button", { name: "loginButton" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("shows rate limit error when too many attempts", async () => {
    mockLoginLimit.mockReturnValue({ allowed: false, retryAfterMs: 15000 });

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText("name@company.com"), "test@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "password");
    await user.click(screen.getByRole("button", { name: "loginButton" }));

    await waitFor(() => {
      expect(screen.getByText(/Too many attempts/)).toBeInTheDocument();
    });
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const passwordInput = screen.getByPlaceholderText("••••••••");
    expect(passwordInput).toHaveAttribute("type", "password");

    // The toggle button is the sibling button inside the password input wrapper
    const toggleBtn = passwordInput.parentElement?.querySelector("button");
    expect(toggleBtn).toBeTruthy();
    await user.click(toggleBtn!);
    expect(passwordInput).toHaveAttribute("type", "text");
  });
});
