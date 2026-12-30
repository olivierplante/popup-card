/**
 * An open popup feeds hass to every card that declares it, not only to the
 * top element: core containers store a hass assignment without forwarding
 * it to their children, so leaf cards froze on production pages until the
 * next popup open.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { close, show } from "../popup-card.js";

let leafEl;

function stubNonPropagatingHelpers() {
  if (!customElements.get("fake-card")) {
    customElements.define(
      "fake-card",
      class extends HTMLElement {
        get hass() {
          return this._hass;
        }
        set hass(value) {
          this._hass = value;
        }
      },
    );
  }
  globalThis.window.loadCardHelpers = async () => ({
    createCardElement: () => {
      const card = document.createElement("div");
      leafEl = document.createElement("fake-card");
      card.appendChild(leafEl);
      let stored;
      Object.defineProperty(card, "hass", {
        get: () => stored,
        set: (value) => {
          stored = value;
        },
      });
      return card;
    },
  });
}

describe("hass feed", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubNonPropagatingHelpers();
    const ha = document.createElement("home-assistant");
    ha.hass = { states: { "sensor.demo": { state: "1" } } };
    document.body.appendChild(ha);
  });

  afterEach(() => {
    close();
    document.body.innerHTML = "";
    delete globalThis.window.loadCardHelpers;
    vi.useRealTimers();
  });

  it("feeds hass to leaves even when the container never forwards it", async () => {
    await show({ title: "T", content: { type: "markdown" } });
    await vi.waitFor(() => expect(leafEl).toBeTruthy());
    const initial = document.querySelector("home-assistant").hass;
    await vi.advanceTimersByTimeAsync(300);
    expect(leafEl.hass).toBe(initial);

    const fresh = { states: { "sensor.demo": { state: "2" } } };
    document.querySelector("home-assistant").hass = fresh;
    await vi.advanceTimersByTimeAsync(300);
    expect(leafEl.hass).toBe(fresh);
  });

  it("hands write-only hass setters a fresh states snapshot", async () => {
    if (!customElements.get("write-only-card")) {
      customElements.define(
        "write-only-card",
        class extends HTMLElement {
          set hass(value) {
            this._hass = value;
          }
        },
      );
    }
    globalThis.window.loadCardHelpers = async () => ({
      createCardElement: () => {
        leafEl = document.createElement("write-only-card");
        return leafEl;
      },
    });
    await show({ title: "T", content: { type: "markdown" } });
    await vi.waitFor(() => expect(leafEl).toBeTruthy());
    const ha = document.querySelector("home-assistant");
    await vi.advanceTimersByTimeAsync(300);

    // Not the live object itself: a write-only setter cannot see it mutate.
    expect(leafEl._hass).not.toBe(ha.hass);
    expect(leafEl._hass.states).not.toBe(ha.hass.states);

    // While nothing moves, the snapshot keeps the same state objects.
    const demo = ha.hass.states["sensor.demo"];
    await vi.advanceTimersByTimeAsync(300);
    expect(leafEl._hass.states["sensor.demo"]).toBe(demo);

    // A replaced state object reaches the next snapshot.
    ha.hass.states["sensor.demo"] = { state: "2" };
    await vi.advanceTimersByTimeAsync(300);
    expect(leafEl._hass.states["sensor.demo"].state).toBe("2");
  });
});
