export const instant = false;

import { getAllBots } from "@/lib/queries/bots";
import BotsClientPage from "./BotsClientPage";

export default async function BotsPage() {
  const bots = await getAllBots(false);
  return <BotsClientPage initialBots={bots} />;
}