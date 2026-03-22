import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join a challenge",
  description: "Browse open challenges and join with your stake.",
};

export default function JoinLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
