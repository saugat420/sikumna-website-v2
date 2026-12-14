import type { Metadata } from "next";
import PaymentPage from "../components/payment/PaymentPage";
import { paymentPrograms } from "../components/payment/paymentData";

export const metadata: Metadata = {
  title: "AI Marketing Launchpad Payment | Sikumna Nepal",
  description: "Complete your AI Marketing Launchpad enrollment using the official Sikumna payment details.",
  alternates: { canonical: "/payment-aml" },
};

export default function AiMarketingLaunchpadPaymentPage() {
  return <PaymentPage program={paymentPrograms.aml} />;
}
