import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "Sikumna Nepal | Learn Skills That Matter for Real Life",
  description:
    "Learn skills that matter with practical education for real life. Sikumna Nepal helps people in Nepal and Nepalese abroad grow professionally and personally.",
};

export default function Home() {
  return <HomeClient />;
}
