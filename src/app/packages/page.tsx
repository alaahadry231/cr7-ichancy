export const instant = false;

import { getAllPackages } from "@/lib/queries/packages";
import PackagesClientPage from "./PackagesClientPage";

export default async function PackagesPage() {
  const packages = await getAllPackages(false);
  return <PackagesClientPage initialPackages={packages} />;
}