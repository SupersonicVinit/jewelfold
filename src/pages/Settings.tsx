
import React from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings as SettingsIcon } from "lucide-react";
import { SettingsSharedPortalSection } from "@/components/settings/SettingsSharedPortalSection";

const Settings = () => {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-6">
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <SettingsIcon className="text-gold" />
              <CardTitle className="text-2xl font-serif">Settings</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-muted-foreground text-sm">
              Manage your workspace and portal settings.
            </div>
          </CardContent>
        </Card>
        <SettingsSharedPortalSection />
      </div>
    </Layout>
  );
};

export default Settings;
