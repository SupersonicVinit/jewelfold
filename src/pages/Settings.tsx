
import React from "react";
import Layout from "@/components/Layout";
import { SettingsSharedPortalSection } from "@/components/settings/SettingsSharedPortalSection";

const Settings = () => {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-6">
        <SettingsSharedPortalSection />
      </div>
    </Layout>
  );
};
export default Settings;
