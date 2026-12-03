import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "Sikumna Nepal | Practical Digital Marketing Course Nepal",
  description:
    "Build practical skills for work and life with Sikumna Nepal. Discover a digital marketing course in Nepal for learners at home and Nepalese living abroad.",
};

export default function Home() {
  return <HomeClient />;
}
