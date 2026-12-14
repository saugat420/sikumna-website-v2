import type { Metadata } from "next";
import PaymentPage from "../components/payment/PaymentPage";
import { paymentPrograms } from "../components/payment/paymentData";

export const metadata: Metadata = {
  title: "U.S. Client Accelerator Payment | Sikumna Nepal",
  description: "Complete your U.S. Client Accelerator enrollment using the official payment details.",
  alternates: { canonical: "/payment-ucap" },
};

export default function UcapPaymentPage() {
  return <PaymentPage program={paymentPrograms.ucap} />;
}
