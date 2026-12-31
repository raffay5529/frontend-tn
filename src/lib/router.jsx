"use client";

import { useEffect } from "react";
import NextLink from "next/link";
import {
  useRouter,
  usePathname,
  useSearchParams as useNextSearchParams,
  useParams as useNextParams,
} from "next/navigation";

const NAV_STATE_KEY = "tn_router_nav_state";

function stashNavState(state) {
  if (state === undefined || state === null) return;
  try {
    sessionStorage.setItem(NAV_STATE_KEY, JSON.stringify(state));
  } catch {
    // sessionStorage unavailable
  }
}

function readNavState() {
  try {
    const raw = sessionStorage.getItem(NAV_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function toHref(to) {
  if (typeof to === "string") return to;
  if (!to) return "/";
  const pathname = to.pathname || "/";
  const search = to.search ? (to.search.startsWith("?") ? to.search : `?${to.search}`) : "";
  const hash = to.hash ? (to.hash.startsWith("#") ? to.hash : `#${to.hash}`) : "";
  return `${pathname}${search}${hash}`;
}

export function Link({ to, replace, state, reloadDocument, preventScrollReset, ...rest }) {
  if (reloadDocument) {
    return <a href={toHref(to)} {...rest} />;
  }
  return (
    <NextLink
      href={toHref(to)}
      replace={replace}
      onClick={(event) => {
        stashNavState(state);
        rest.onClick?.(event);
      }}
      {...rest}
    />
  );
}

function matchPath(pathname, to, end = false) {
  const target = toHref(to).split(/[?#]/)[0] || "/";
  if (target === "/") {
    return end ? pathname === "/" : true;
  }
  if (pathname === target) return true;
  if (end) return false;
  return pathname.startsWith(`${target}/`);
}

export function NavLink({ to, className, style, end = false, children, ...rest }) {
  const pathname = usePathname() || "/";
  const isActive = matchPath(pathname, to, end);
  const linkProps = {
    "aria-current": isActive ? "page" : undefined,
    ...rest,
  };

  return (
    <Link to={to} className={typeof className === "function" ? className({ isActive, isPending: false, isTransitioning: false }) : className} style={typeof style === "function" ? style({ isActive, isPending: false, isTransitioning: false }) : style} {...linkProps}>
      {typeof children === "function" ? children({ isActive, isPending: false, isTransitioning: false }) : children}
    </Link>
  );
}

export function useNavigate() {
  const router = useRouter();

  return (to, options = {}) => {
    const { replace = false, state, preventScrollReset } = options || {};

    if (typeof to === "number") {
      window.history.go(to);
      return;
    }

    stashNavState(state);
    const href = toHref(to);
    const navigateOptions = { scroll: preventScrollReset ? false : undefined };

    if (replace) {
      return router.replace(href, navigateOptions);
    }
    return router.push(href, navigateOptions);
  };
}

export function useSearchParams() {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const params = useNextSearchParams();
  const current = params ? new URLSearchParams(params.toString()) : new URLSearchParams();

  const setSearchParams = (nextInit, navigateOptions = {}) => {
    let next;
    if (typeof nextInit === "function") {
      next = nextInit(new URLSearchParams(current.toString()));
    } else if (typeof nextInit === "string") {
      const raw = nextInit.startsWith("?") ? nextInit.slice(1) : nextInit;
      next = new URLSearchParams(raw);
    } else {
      next = new URLSearchParams(nextInit || "");
    }

    const query = next.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    const options = { scroll: false };

    if (navigateOptions?.replace) {
      router.replace(href, options);
      return;
    }
    router.push(href, options);
  };

  return [current, setSearchParams];
}

export function useParams() {
  return useNextParams() || {};
}

export function useLocation() {
  const pathname = usePathname() || "/";

  return {
    pathname,
    search: "",
    hash: "",
    state: readNavState(),
    key: pathname,
  };
}

export function Outlet({ children }) {
  return children ?? null;
}

export function Navigate({ to, replace = false, state }) {
  const router = useRouter();
  const href = toHref(to);

  useEffect(() => {
    stashNavState(state);
    if (replace) {
      router.replace(href);
    } else {
      router.push(href);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href, replace]);

  return null;
}
