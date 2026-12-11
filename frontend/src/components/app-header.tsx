import AppNav from "./app-nav";
import LogoutButton from "./logout-button";

type AppHeaderProps = {
  name: string;
  email: string;
  role: string;
};

export default function AppHeader({ name, email, role }: AppHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              S
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                SaaS Booking
              </p>
              <p className="text-xs text-slate-500">Booking management</p>
            </div>
          </div>

          <AppNav />
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-900">{name}</p>
            <p className="text-xs text-slate-500">{email}</p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
            {role}
          </span>

          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
