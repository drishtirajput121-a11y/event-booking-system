import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MyBookingsView from "./MyBookingsView";

const BOOKINGS = [
  {
    id: 10,
    event: {
      id: 1,
      code: "CON-101",
      name: "Midnight Synthwave Live",
      venue: "Skyline Amphitheatre",
      starts_at: "2026-12-25T19:00:00Z",
    },
    tickets: 2,
    total_price: "150.00",
    booked_at: "2026-12-12T10:00:00Z",
    status: "confirmed",
    can_cancel: true,
  },
  {
    id: 11,
    event: {
      id: 2,
      code: "THT-404",
      name: "The Glass Stage",
      venue: "Royal Theatre",
      starts_at: "2026-12-20T18:00:00Z",
    },
    tickets: 1,
    total_price: "45.00",
    booked_at: "2026-12-11T09:00:00Z",
    status: "cancelled",
    can_cancel: false,
  },
];

describe("MyBookingsView", () => {
  it("renders Cancel button only for cancellable bookings and triggers onCancel", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn().mockResolvedValue({});

    render(<MyBookingsView bookings={BOOKINGS} loading={false} onCancel={onCancel} />);

    const activeCard = screen.getByTestId("booking-card-10");
    const cancelButton = within(activeCard).getByRole("button", { name: /cancel booking/i });
    expect(cancelButton).toBeEnabled();

    const cancelledCard = screen.getByTestId("booking-card-11");
    expect(within(cancelledCard).queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();

    await user.click(cancelButton);
    expect(onCancel).toHaveBeenCalledWith(10);
  });
});
