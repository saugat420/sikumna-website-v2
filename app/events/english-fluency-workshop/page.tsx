import EventLandingPage from "../EventLandingPage";
import { englishFluencyEvent } from "../eventData";
import { buildEventMetadata } from "../eventMetadata";

export function generateMetadata() {
  return buildEventMetadata(englishFluencyEvent.title, "Join Sikumna Nepal’s free English fluency workshop and learn practical techniques to speak more confidently in daily life, work and interviews.", englishFluencyEvent.heroImage, "/events/english-fluency-workshop");
}

export default function EnglishFluencyWorkshopPage() {
  return <EventLandingPage event={englishFluencyEvent} />;
}
