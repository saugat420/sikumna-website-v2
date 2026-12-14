import type { Metadata } from "next";
import PaymentPage from "../components/payment/PaymentPage";
import { paymentPrograms } from "../components/payment/paymentData";

export const metadata: Metadata = {
  title: "English Fluency Launchpad Payment | Sikumna Nepal",
  description: "Complete your English Fluency Launchpad enrollment using the official Sikumna payment details.",
  alternates: { canonical: "/payment-sen" },
};

export default function EnglishFluencyLaunchpadPaymentPage() {
  return <PaymentPage program={paymentPrograms.sen} />;
}
