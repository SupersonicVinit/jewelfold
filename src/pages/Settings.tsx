
import React from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings as SettingsIcon } from "lucide-react";

const Settings = () => {
  return (
    <Layout>
      <Card className="max-w-xl mx-auto mt-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <SettingsIcon className="text-gold" />
            <CardTitle className="text-2xl font-serif">Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">
            This is the settings section. Place your settings content here.
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
};

export default Settings;
