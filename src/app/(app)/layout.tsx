import { AppProvider } from "@/components/app-provider";
import { BottomNav } from "@/components/bottom-nav";
import { RestTimerProvider } from "@/components/rest-timer";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppProvider>
      <RestTimerProvider>
        <main className="mx-auto w-full max-w-md px-4 pb-[calc(10rem+env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <BottomNav />
      </RestTimerProvider>
    </AppProvider>
  );
}
