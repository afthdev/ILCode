import type { Metadata } from "next";
import { SettingsView } from "@/components/SettingsView";

export const metadata: Metadata = {
  title: "Settings — ILCode",
  description:
    "Manage your ILCode color theme, account session, synced progress, and browser data.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
