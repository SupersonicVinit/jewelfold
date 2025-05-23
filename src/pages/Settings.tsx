
import React from "react";
import Layout from "@/components/Layout";
import { SettingsSharedPortalSection } from "@/components/settings/SettingsSharedPortalSection";
import { SettingsAnalyticsSection } from "@/components/settings/SettingsAnalyticsSection";

const Settings = () => {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-6">
        <SettingsAnalyticsSection />
        <SettingsSharedPortalSection />
      </div>
    </Layout>
  );
};
export default Settings;
