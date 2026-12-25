import { act, fireEvent, render, screen } from "@testing-library/react";
import { createMockRoom } from "@baditaflorin/mesh-common/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("a game", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("asks every question once for 30 seconds, ends, and can be played again", () => {
    const room = createMockRoom({ peerId: "me" });
    const quizzes = room.doc.getMap("quizzes");
    for (const [id, q] of [
      ["ana", "First?"],
      ["tom", "Second?"],
    ])
      quizzes.set(id!, { q, options: ["one", "two", "three", "four"], answerIdx: 1 });
    render(<Feature room={room} config={config} />);
    wait(17_000);
    fireEvent.click(screen.getByRole("button", { name: "start hosting" }));

    const asked = () => document.querySelector(".quiz-q-text")?.textContent;
    const first = asked();
    expect(document.querySelector(".quiz-bar-fill")).toHaveTextContent("30s");
    wait(28_000);
    expect(asked()).toBe(first);
    wait(4_000);
    expect(asked()).not.toBe(first);
    wait(30_000);
    expect(asked()).toBeUndefined();
    expect(screen.getByText("final scores")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "play again" }));
    expect(screen.getByPlaceholderText("your question")).toBeInTheDocument();
    expect(quizzes.size).toBe(0);
  });
});
