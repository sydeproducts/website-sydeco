import { cn } from "@/lib/utils";

export function Screen({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-[1024px]:min-h-[900px]", className)}>
      <div className="mx-auto w-full max-w-[1440px] wrap-pad">
        {children}
      </div>
    </section>
  );
}
