import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

// Read from the page so a name changed in Application Settings needs no rebuild.
// There is no document while Inertia renders on the server.
const appName = () =>
    (typeof document === 'undefined'
        ? null
        : document.querySelector<HTMLMetaElement>('meta[name="app-name"]')
              ?.content) ??
    (import.meta.env.VITE_APP_NAME || 'Laravel');

void createInertiaApp({
    // Seo::withSiteName() follows the same rule on the server.
    title: (title) =>
        !title || title.includes(appName())
            ? title || appName()
            : `${title} - ${appName()}`,
    layout: (name) => {
        switch (true) {
            case name === 'welcome' || name.startsWith('public/'):
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#fa6808',
    },
});

// This will set light / dark mode on load...
initializeTheme();
