import React from "react";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  BrandIntroReveal,
  INTRO_FAILSAFE_MS,
  INTRO_STORAGE_KEY,
  _resetIntroMemoryFlagForTests,
} from "../components/landing/BrandIntroReveal";

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: reducedMotion && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("BrandIntroReveal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    _resetIntroMemoryFlagForTests();
    window.sessionStorage.clear();
    mockMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders non-blocking accessible overlay on first visit and marks sessionStorage", () => {
    render(<BrandIntroReveal />);

    const overlay = screen.getByTestId("brand-intro-reveal");
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveAttribute("role", "presentation");
    expect(overlay.className).toContain("pointer-events-none");
    expect(window.sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
  });

  it("auto-dismisses via failsafe timeout so it can never remain stuck", () => {
    render(<BrandIntroReveal />);
    expect(screen.getByTestId("brand-intro-reveal")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(INTRO_FAILSAFE_MS);
    });

    expect(screen.queryByTestId("brand-intro-reveal")).not.toBeInTheDocument();
  });

  it("dismisses immediately when the overlay animation ends", () => {
    render(<BrandIntroReveal />);
    const overlay = screen.getByTestId("brand-intro-reveal");

    // Child element animation finishing must not dismiss prematurely.
    const child = overlay.firstElementChild as HTMLElement;
    fireEvent(child, new Event("animationend", { bubbles: true }));
    expect(screen.getByTestId("brand-intro-reveal")).toBeInTheDocument();

    fireEvent(overlay, new Event("animationend", { bubbles: true }));

    expect(screen.queryByTestId("brand-intro-reveal")).not.toBeInTheDocument();
  });

  it("skips intro on returning visit in the same session", () => {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    render(<BrandIntroReveal />);

    expect(screen.queryByTestId("brand-intro-reveal")).not.toBeInTheDocument();
  });

  it("skips intro when prefers-reduced-motion is enabled", () => {
    mockMatchMedia(true);
    render(<BrandIntroReveal />);

    expect(screen.queryByTestId("brand-intro-reveal")).not.toBeInTheDocument();
  });

  it("falls back gracefully to in-memory flag when sessionStorage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    const first = render(<BrandIntroReveal />);
    expect(screen.getByTestId("brand-intro-reveal")).toBeInTheDocument();
    first.unmount();

    render(<BrandIntroReveal />);
    expect(screen.queryByTestId("brand-intro-reveal")).not.toBeInTheDocument();
  });
});
