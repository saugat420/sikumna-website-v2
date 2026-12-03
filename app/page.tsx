import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "Sikumna Nepal | Learn Skills That Matter for Real Life",
  description:
    "Practical live mentorship, expert-led programs and free masterclasses designed to help you build skills you can use in your career, business and everyday life.",
};

export default function Home() {
  return <HomeClient />;
}
