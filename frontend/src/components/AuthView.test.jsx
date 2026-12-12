import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AuthView from "./AuthView";

describe("AuthView", () => {
  it("logs in user with email and password", async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockResolvedValue({
      token: "tok",
      user: { id: 1, username: "drishti", email: "d@example.com", role: "user" },
    });

    render(<AuthView onLogin={onLogin} onRegister={vi.fn()} />);

    expect(screen.getByText(/Book\. Attend\. Enjoy\./i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), "d@example.com");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(onLogin).toHaveBeenCalledWith({
      email: "d@example.com",
      password: "secret123",
    });
  });

  it("switches to register mode and submits username, email and password", async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn().mockResolvedValue({
      user: { id: 2, username: "drishti", email: "d@example.com", role: "user" },
    });

    render(<AuthView onLogin={vi.fn()} onRegister={onRegister} />);

    await user.click(screen.getByRole("button", { name: /create account/i }));
    await user.type(screen.getByLabelText(/username/i), "drishti");
    await user.type(screen.getByLabelText(/email/i), "d@example.com");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /register/i }));

    expect(onRegister).toHaveBeenCalledWith({
      username: "drishti",
      email: "d@example.com",
      password: "secret123",
    });
  });

  it("renders backend error message when login fails", async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockRejectedValue(new Error("Invalid email or password."));

    render(<AuthView onLogin={onLogin} onRegister={vi.fn()} />);

    await user.type(screen.getByLabelText(/email/i), "bad@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrongpass");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
  });
});
