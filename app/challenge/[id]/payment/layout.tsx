import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment & escrow",
  description: "Stake, escrow status, and transaction history for this challenge.",
};

export default function ChallengePaymentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
