/**
 * Test-build diagnostics. The live-update failure could only be observed on
 * the production page, so test builds (?v=*-test) draw one counter line in
 * the dialog: instance/event counts expose a duplicated module load, ticks
 * prove the interval runs, root changes prove the hass source moves, pushes
 * prove the open card is being fed.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { close, show } from "../popup-card.js";

function stubHelpers() {
  globalThis.window.loadCardHelpers = async () => ({
    createCardElement: () => document.createElement("div"),
  });
}

function overlay() {
  return document.querySelector(".popup-card-overlay");
}

function counters() {
  const text = overlay().querySelector(".popup-card-debug").textContent;
  const grab = (label) => parseInt(text.match(new RegExp(" " + label + "=(\\d+)"))[1], 10);
  return { text, ticks: grab("tick"), roots: grab("root"), pushes: grab("push") };
}

describe("test-build diagnostics", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubHelpers();
    const ha = document.createElement("home-assistant");
    ha.hass = { states: { "sensor.demo": { state: "1" } } };
    document.body.appendChild(ha);
  });

  afterEach(() => {
    close();
    document.body.innerHTML = "";
    delete globalThis.window.loadCardHelpers;
    delete globalThis.window.__POPUP_CARD_DEBUG;
    vi.useRealTimers();
  });

  it("stays hidden in a normal build", async () => {
    await show({ title: "T", content: { type: "markdown" } });
    await vi.waitFor(() => expect(overlay()).toBeTruthy());
    expect(overlay().querySelector(".popup-card-debug")).toBeNull();
  });

  it("counts ticks, root hass changes and pushes when on", async () => {
    window.__POPUP_CARD_DEBUG = true;
    await show({ title: "T", content: { type: "markdown" } });
    await vi.waitFor(() => expect(overlay()).toBeTruthy());

    await vi.advanceTimersByTimeAsync(1000);
    let snapshot = counters();
    expect(snapshot.ticks).toBeGreaterThanOrEqual(3);
    // The same hass object every tick: nothing changed, nothing pushed.
    expect(snapshot.roots).toBe(0);
    expect(snapshot.pushes).toBe(0);

    // HA-style update: a new hass object identity on a state change.
    document.querySelector("home-assistant").hass = {
      states: { "sensor.demo": { state: "2" } },
    };
    await vi.advanceTimersByTimeAsync(300);
    snapshot = counters();
    expect(snapshot.roots).toBe(1);
    expect(snapshot.pushes).toBe(1);
  });

  it("reports where the pushed hass stops in the card chain", async () => {
    window.__POPUP_CARD_DEBUG = true;
    if (!customElements.get("button-card")) {
      customElements.define("button-card", class extends HTMLElement {});
    }
    globalThis.window.loadCardHelpers = async () => ({
      createCardElement: () => {
        const card = document.createElement("div");
        const button = document.createElement("button-card");
        button.attachShadow({ mode: "open" });
        card.appendChild(button);
        let stored;
        Object.defineProperty(card, "hass", {
          get: () => stored,
          set: (value) => {
            stored = value;
            button.hass = value;
          },
        });
        return card;
      },
    });
    await show({ title: "T", content: { type: "markdown" } });
    await vi.waitFor(() => expect(overlay()).toBeTruthy());

    document.querySelector("button-card").shadowRoot.textContent = "↻ Confirm?";
    document.querySelector("home-assistant").hass = {
      states: { "sensor.demo": { state: "2" } },
    };
    await vi.advanceTimersByTimeAsync(300);
    const text = counters().text;
    expect(text).toContain("tag=div");
    expect(text).toContain("set=1");
    expect(text).toContain("leaf=1/1");
    expect(text).toContain("conf=1");
  });
});
