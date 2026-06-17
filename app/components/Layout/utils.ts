import type { Link } from "react-router";
import type { BreadcrumbsItem, ListMenuItem } from "@zvoove/unity-ui";

/** Resolves the active side-navigation item id from the current pathname. */
export function getActiveItemId(
  pathname: string,
  menuItems: ListMenuItem<typeof Link>[],
): string {
  if (pathname === "/" || pathname === "") return "home";
  const firstSlug = pathname.split("/")[1] || "";
  return menuItems.find((item) => item.id === firstSlug)?.id ?? "home";
}

/** Builds the breadcrumb trail for the current pathname. */
export function getBreadcrumbItems(
  pathname: string,
  t: (key: string) => string,
): BreadcrumbsItem<typeof Link>[] {
  if (pathname === "/" || pathname === "") {
    return [{ label: t("nav.home"), to: "/" }];
  }

  if (pathname.startsWith("/users")) {
    return [
      { label: t("nav.home"), to: "/" },
      { label: t("nav.users"), to: "/users" },
    ];
  }

  return [{ label: t("nav.home"), to: "/" }];
}

/** Formats a date for the page header using the active locale. */
export function formatHeaderDate(date: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
