import type { Metadata } from "next";
import { Container } from "../components/DesignSystem";
import ProgramDirectory from "../components/ProgramDirectory";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
export const metadata: Metadata = { title: "Practical Programs | Sikumna Nepal", description: "Explore practical live cohort programs in digital marketing, communication, personal finance, branding and English fluency.", alternates: { canonical: "/programs" } };
export default function ProgramsPage() { return <><SiteHeader /><main className="programs-page"><Container><ProgramDirectory headingLevel="h1" /></Container></main><SiteFooter /></>; }
