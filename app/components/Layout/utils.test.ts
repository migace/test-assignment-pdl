import type { Link } from "react-router";
import type { ListMenuItem } from "@zvoove/unity-ui";
import { describe, expect, it } from "vitest";

import {
  formatHeaderDate,
  getActiveItemId,
  getBreadcrumbItems,
} from "./utils";

const menuItems = [
  { label: "Home", id: "home", icon: "home", to: "/" },
  { label: "Users", id: "users", icon: "users", to: "/users" },
] as ListMenuItem<typeof Link>[];

// `t` returns the key verbatim so assertions can check which keys were used.
const t = (key: string) => key;

describe("getActiveItemId", () => {
  it("returns 'home' for the root path", () => {
    expect(getActiveItemId("/", menuItems)).toBe("home");
    expect(getActiveItemId("", menuItems)).toBe("home");
  });

  it("matches the first path segment to a menu item id", () => {
    expect(getActiveItemId("/users", menuItems)).toBe("users");
    expect(getActiveItemId("/users/123", menuItems)).toBe("users");
  });

  it("falls back to 'home' for unknown paths", () => {
    expect(getActiveItemId("/unknown", menuItems)).toBe("home");
  });
});

describe("getBreadcrumbItems", () => {
  it("returns a single home crumb for the root path", () => {
    expect(getBreadcrumbItems("/", t)).toEqual([{ label: "nav.home", to: "/" }]);
    expect(getBreadcrumbItems("", t)).toEqual([{ label: "nav.home", to: "/" }]);
  });

  it("appends the users crumb under /users", () => {
    expect(getBreadcrumbItems("/users", t)).toEqual([
      { label: "nav.home", to: "/" },
      { label: "nav.users", to: "/users" },
    ]);
    expect(getBreadcrumbItems("/users/123", t)).toEqual([
      { label: "nav.home", to: "/" },
      { label: "nav.users", to: "/users" },
    ]);
  });

  it("falls back to just the home crumb for unknown paths", () => {
    expect(getBreadcrumbItems("/unknown", t)).toEqual([
      { label: "nav.home", to: "/" },
    ]);
  });
});

describe("formatHeaderDate", () => {
  const date = new Date("2026-06-17T12:00:00Z");

  it("formats a date with weekday, day, month and year for the locale", () => {
    expect(formatHeaderDate(date, "en-US")).toBe("Wednesday, June 17, 2026");
  });

  it("localizes month and weekday names", () => {
    expect(formatHeaderDate(date, "de-DE")).toBe("Mittwoch, 17. Juni 2026");
  });
});
