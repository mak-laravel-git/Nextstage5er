import {
    BusFront,
    LayoutGrid,
    Route,
    Search,
    Settings,
    UserCog,
    Users,
} from 'lucide-react';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as adminJourneys } from '@/routes/admin/journeys';
import { index as adminOperators } from '@/routes/admin/operators';
import { edit as seoSettings } from '@/routes/admin/seo';
import { edit as applicationSettings } from '@/routes/admin/settings';
import { index as adminUsers } from '@/routes/admin/users';
import { edit as profileSettings } from '@/routes/profile';
import { dashboard as userDashboard } from '@/routes/user';
import type { NavItem, Role } from '@/types';

/** Sidebar menu per role. Add a new page here and it appears in the sidebar. */
export const navigation: Record<Role, NavItem[]> = {
    admin: [
        {
            title: 'Dashboard',
            group: 'Overview',
            href: adminDashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Operators',
            group: 'Manage',
            href: adminOperators(),
            icon: BusFront,
        },
        {
            title: 'Journeys',
            group: 'Manage',
            href: adminJourneys(),
            icon: Route,
        },
        { title: 'Users', group: 'Manage', href: adminUsers(), icon: Users },
        { title: 'SEO', group: 'Manage', href: seoSettings(), icon: Search },
        {
            title: 'Application settings',
            group: 'Manage',
            href: applicationSettings(),
            icon: Settings,
        },
        {
            title: 'My account',
            group: 'Account',
            href: profileSettings(),
            icon: UserCog,
        },
    ],
    user: [
        {
            title: 'Dashboard',
            group: 'Overview',
            href: userDashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'My account',
            group: 'Account',
            href: profileSettings(),
            icon: UserCog,
        },
    ],
};
