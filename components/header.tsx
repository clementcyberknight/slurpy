"use client";

import Link from "next/link";

type HeaderProps = {
  showDashboardLink?: boolean;
};

export default function Header({ showDashboardLink = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold text-gray-900">
          Sanwo
        </Link>
        {showDashboardLink ? (
          <Link
            href="/dashboard"
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Dashboard
          </Link>
        ) : null}
      </div>
    </header>
  );
}
