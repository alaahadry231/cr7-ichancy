export const instant = false;

import WheelClient from "./WheelClient";

export const metadata = {
  title: "عجلة الجوائز | CR7 ICHANCY",
  description: "سجّل دخولك عبر تيليغرام، أدخل كود السحب ولف عجلة الجوائز الفخمة لتربح!",
};

export default function WheelPage() {
  return <WheelClient />;
}