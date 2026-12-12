import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import EventsDashboard from "./EventsDashboard";

const SAMPLE_EVENTS = [
  {
    id: 1,
    code: "CON-101",
    name: "Midnight Synthwave Live",
    venue: "Skyline Amphitheatre",
    category: "concert",
    starts_at: "2026-12-25T19:00:00Z",
    price: "75.00",
    seats_available: 12,
    is_sold_out: false,
    has_started: false,
  },
  {
    id: 2,
    code: "CON-999",
    name: "Acoustic Unplugged Gala",
    venue: "Velvet Lounge",
    category: "concert",
    starts_at: "2026-12-26T20:00:00Z",
    price: "95.00",
    seats_available: 0,
    is_sold_out: true,
    has_started: false,
  },
  {
    id: 3,
    code: "SPT-303",
    name: "City Derby Championship",
    venue: "Metro Stadium",
    category: "sports",
    starts_at: "2026-12-10T15:00:00Z",
    price: "60.00",
    seats_available: 50,
    is_sold_out: false,
    has_started: true,
  },
];

describe("EventsDashboard", () => {
  it("greets the logged-in user and renders events with disabled Book buttons for sold-out and started events", () => {
    render(
      <EventsDashboard
        user={{ username: "drishti", role: "user" }}
        events={SAMPLE_EVENTS}
        loading={false}
        onSearch={vi.fn()}
        onBook={vi.fn()}
      />
    );

    expect(screen.getByText(/Hey drishti!/i)).toBeInTheDocument();

    const synthCard = screen.getByTestId("event-card-1");
    expect(within(synthCard).getByRole("button", { name: /^book$/i })).toBeEnabled();

    const soldOutCard = screen.getByTestId("event-card-2");
    expect(within(soldOutCard).getByRole("button", { name: /sold out/i })).toBeDisabled();

    const startedCard = screen.getByTestId("event-card-3");
    expect(within(startedCard).getByRole("button", { name: /started/i })).toBeDisabled();
  });

  it("triggers search when filtering by category pill or search fields", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(
      <EventsDashboard
        user={{ username: "drishti", role: "user" }}
        events={SAMPLE_EVENTS}
        loading={false}
        onSearch={onSearch}
        onBook={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /^sports$/i }));
    expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ category: "sports" }));

    await user.type(screen.getByPlaceholderText(/search by event name/i), "Synth");
    await user.click(screen.getByRole("button", { name: /^search$/i }));
    expect(onSearch).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "Synth", category: "sports" })
    );
  });

  it("opens booking modal, updates total price when choosing tickets, and submits booking", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn().mockResolvedValue({ id: 99, tickets: 3, total_price: "225.00" });

    render(
      <EventsDashboard
        user={{ username: "drishti", role: "user" }}
        events={SAMPLE_EVENTS}
        loading={false}
        onSearch={vi.fn()}
        onBook={onBook}
      />
    );

    const synthCard = screen.getByTestId("event-card-1");
    await user.click(within(synthCard).getByRole("button", { name: /^book$/i }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Midnight Synthwave Live")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /increase tickets/i }));
    await user.click(within(dialog).getByRole("button", { name: /increase tickets/i }));

    expect(within(dialog).getByTestId("booking-total")).toHaveTextContent("$225.00");

    await user.click(within(dialog).getByRole("button", { name: /confirm booking/i }));
    expect(onBook).toHaveBeenCalledWith(1, 3);
  });
});
