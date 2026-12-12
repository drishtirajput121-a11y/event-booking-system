import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ActionButton from "./ActionButton";

describe("ActionButton", () => {
  it("renders the skew-shine hover button without glow classes", () => {
    render(<ActionButton variant="shine">Book Now</ActionButton>);
    const button = screen.getByRole("button", { name: "Book Now" });

    expect(button.className).toContain("bg-neutral-950");
    expect(button.className).toContain("hover:scale-110");
    expect(button.className).not.toMatch(/drop-shadow|shadow-\[/);
    expect(button.innerHTML).toContain("bg-white/20");
    expect(button.innerHTML).toContain("[transform:skew(-12deg)_translateX(-100%)]");
  });

  it("renders the blue circle-expand hover button without glow classes", () => {
    render(<ActionButton variant="expand">Proceed</ActionButton>);
    const button = screen.getByRole("button", { name: "Proceed" });

    expect(button.className).toContain("bg-neutral-950");
    expect(button.className).toContain("text-neutral-50");
    expect(button.className).not.toMatch(/drop-shadow|shadow-\[/);
    expect(button.innerHTML).toContain("bg-blue-500");
    expect(button.innerHTML).toContain("group-hover:h-56");
    expect(button.innerHTML).toContain("group-hover:w-32");
  });

  it("disables interaction when disabled prop is true", () => {
    render(
      <ActionButton variant="shine" disabled>
        Sold Out
      </ActionButton>
    );
    const button = screen.getByRole("button", { name: "Sold Out" });
    expect(button).toBeDisabled();
    expect(button.className).toContain("cursor-not-allowed");
  });
});
