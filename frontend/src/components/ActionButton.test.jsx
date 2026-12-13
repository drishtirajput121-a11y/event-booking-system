import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ActionButton from "./ActionButton";

describe("ActionButton", () => {
  it("renders the primary brand-gradient button by default", () => {
    render(<ActionButton>Book Now</ActionButton>);
    const button = screen.getByRole("button", { name: "Book Now" });

    expect(button.className).toContain("from-brand-500");
    expect(button.className).toContain("rounded-full");
    expect(button).toBeEnabled();
  });

  it("renders secondary and danger variants", () => {
    render(
      <>
        <ActionButton variant="secondary">Edit</ActionButton>
        <ActionButton variant="danger">Delete</ActionButton>
      </>
    );

    expect(screen.getByRole("button", { name: "Edit" }).className).toContain("bg-ink-800");
    expect(screen.getByRole("button", { name: "Delete" }).className).toContain("text-rose-300");
  });

  it("disables interaction when disabled prop is true", () => {
    render(<ActionButton disabled>Sold Out</ActionButton>);
    const button = screen.getByRole("button", { name: "Sold Out" });

    expect(button).toBeDisabled();
    expect(button.className).toContain("cursor-not-allowed");
  });
});
