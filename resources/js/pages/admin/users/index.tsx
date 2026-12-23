import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { Search, Trash2 } from 'lucide-react';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { destroy, index, update } from '@/routes/admin/users';
import type { Role, User } from '@/types';

type ListedUser = Pick<
    User,
    'id' | 'name' | 'email' | 'role' | 'email_verified_at' | 'created_at'
>;

type Props = {
    users: {
        data: ListedUser[];
        prev_page_url: string | null;
        next_page_url: string | null;
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    search: string;
    role: Role | null;
    counts: Record<'all' | Role, number>;
    roles: Role[];
};

export default function UsersIndex({
    users,
    search,
    role,
    roles,
    counts,
}: Props) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    const filters = [
        { label: 'All', value: null, count: counts.all },
        ...roles.map((value) => ({
            label: value === 'admin' ? 'Admins' : 'Users',
            value,
            count: counts[value],
        })),
    ];

    return (
        <>
            <Head title="Users" />

            <PageContainer
                title="Users"
                description="Change roles or remove accounts"
            >
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b p-4">
                        <nav
                            aria-label="Filter by role"
                            className="flex gap-1 rounded-lg bg-muted p-1"
                        >
                            {filters.map((filter) => (
                                <Link
                                    key={filter.label}
                                    href={index({
                                        query: {
                                            search: search || undefined,
                                            role: filter.value ?? undefined,
                                        },
                                    })}
                                    aria-current={
                                        role === filter.value
                                            ? 'page'
                                            : undefined
                                    }
                                    className={`rounded-md px-3 py-1 text-sm ${role === filter.value ? 'bg-card shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    {filter.label}{' '}
                                    <span className="text-muted-foreground tabular-nums">
                                        {filter.count}
                                    </span>
                                </Link>
                            ))}
                        </nav>

                        <Form
                            {...index.form()}
                            className="relative w-full sm:w-72"
                        >
                            {role && (
                                <input type="hidden" name="role" value={role} />
                            )}
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                key={search}
                                name="search"
                                type="search"
                                defaultValue={search}
                                placeholder="Search name or email"
                                aria-label="Search users"
                                className="pl-9"
                            />
                        </Form>
                    </div>

                    <div className="@container overflow-x-auto">
                        <table className="stack-table w-full text-sm">
                            <thead className="border-b text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Account
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Email status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Joined
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Role
                                    </th>
                                    <th className="px-4 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-muted/50"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    aria-hidden
                                                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary"
                                                >
                                                    {getInitials(user.name)}
                                                </span>
                                                <div>
                                                    <p className="font-medium">
                                                        {user.name}
                                                        {user.id ===
                                                            auth.user.id && (
                                                            <span className="ml-2 font-normal text-muted-foreground">
                                                                you
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className="inline-flex items-center gap-2">
                                                <span
                                                    className={`size-1.5 rounded-full ${user.email_verified_at ? 'bg-primary' : 'bg-muted-foreground'}`}
                                                />
                                                {user.email_verified_at
                                                    ? 'Verified'
                                                    : 'Not verified'}
                                            </span>
                                        </td>
                                        <td
                                            data-label="Joined"
                                            className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums"
                                        >
                                            {new Date(
                                                user.created_at,
                                            ).toLocaleDateString('en-GB', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Select
                                                value={user.role}
                                                disabled={
                                                    user.id === auth.user.id
                                                }
                                                onValueChange={(value) =>
                                                    router.patch(
                                                        update(user.id).url,
                                                        { role: value },
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    className="w-28 capitalize"
                                                    aria-label={`Role of ${user.name}`}
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {roles.map((value) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                            className="capitalize"
                                                        >
                                                            {value}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {user.id !== auth.user.id && (
                                                <DeleteUserButton user={user} />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {users.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-muted-foreground"
                                        >
                                            No account matches this search
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm">
                        <span className="text-muted-foreground tabular-nums">
                            {users.from ?? 0} to {users.to ?? 0} of{' '}
                            {users.total}
                        </span>
                        <div className="flex gap-2">
                            <PageLink url={users.prev_page_url}>
                                Previous
                            </PageLink>
                            <PageLink url={users.next_page_url}>Next</PageLink>
                        </div>
                    </div>
                </div>
            </PageContainer>
        </>
    );
}

function PageLink({ url, children }: { url: string | null; children: string }) {
    if (!url) {
        return (
            <Button variant="outline" size="sm" disabled>
                {children}
            </Button>
        );
    }

    return (
        <Button variant="outline" size="sm" asChild>
            <Link href={url} preserveScroll>
                {children}
            </Link>
        </Button>
    );
}

function DeleteUserButton({ user }: { user: ListedUser }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${user.name}`}
                >
                    <Trash2 className="text-destructive" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Delete {user.name}?</DialogTitle>
                <DialogDescription>
                    The account {user.email} will be removed permanently.
                </DialogDescription>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="secondary">Cancel</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        onClick={() =>
                            router.delete(destroy(user.id).url, {
                                preserveScroll: true,
                            })
                        }
                    >
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

UsersIndex.layout = {
    breadcrumbs: [{ title: 'Users', href: index() }],
};
