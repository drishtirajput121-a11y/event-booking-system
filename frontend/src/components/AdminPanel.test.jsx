import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AdminPanel from "./AdminPanel";

const EVENTS = [
  {
    id: 1,
    code: "CON-101",
    name: "Midnight Synthwave Live",
    venue: "Skyline Amphitheatre",
    category: "concert",
    starts_at: "2026-12-25T19:00:00Z",
    price: "75.00",
    seats_available: 10,
  },
];

describe("AdminPanel", () => {
  it("creates a new event on submit", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue({});

    render(
      <AdminPanel
        events={EVENTS}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onAddSeats={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/event code/i), "cnf-500");
    await user.type(screen.getByLabelText(/event name/i), "AI Dev Day");
    await user.type(screen.getByLabelText(/venue/i), "Grand Hall");
    await user.selectOptions(screen.getByLabelText(/category/i), "conference");
    await user.type(screen.getByLabelText(/date & time/i), "2026-12-30T10:00");
    await user.type(screen.getByLabelText(/ticket price/i), "99.00");
    await user.type(screen.getByLabelText(/seats available/i), "50");

    await user.click(screen.getByRole("button", { name: /create event/i }));
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "cnf-500",
        name: "AI Dev Day",
        venue: "Grand Hall",
        category: "conference",
        price: "99.00",
        seats_available: 50,
      })
    );
  });

  it("adds seats and deletes an event", async () => {
    const user = userEvent.setup();
    const onAddSeats = vi.fn().mockResolvedValue({});
    const onDelete = vi.fn().mockResolvedValue({});

    render(
      <AdminPanel
        events={EVENTS}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={onDelete}
        onAddSeats={onAddSeats}
      />
    );

    const row = screen.getByTestId("admin-event-1");
    await user.type(within(row).getByLabelText(/add seats/i), "25");
    await user.click(within(row).getByRole("button", { name: /\+ seats/i }));
    expect(onAddSeats).toHaveBeenCalledWith(1, 25);

    await user.click(within(row).getByRole("button", { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith(1);
  });
});
