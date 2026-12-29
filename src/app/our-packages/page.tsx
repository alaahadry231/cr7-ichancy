export const instant = false;

import OurPackagesClient from "./OurPackagesClient";

export const metadata = {
  title: "بكجاتنا | AshrafTek Ichancy",
  description: "شاهد صور البكجات الرابحة وتفاعل معها بالإعجاب والتعليق.",
};

export default function OurPackagesPage() {
  return <OurPackagesClient />;
}
