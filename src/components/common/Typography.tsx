import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function Heading({ children, className, level = 1 }: { children: React.ReactNode; className?: string; level?: 1 | 2 | 3 }) {
    const Tag = `h${level}` as keyof JSX.IntrinsicElements;
    const styles = {
        1: "text-4xl md:text-5xl font-medium tracking-tight text-gray-900",
        2: "text-2xl md:text-3xl font-medium tracking-tight text-gray-900",
        3: "text-xl font-medium text-gray-900",
    };

    return <Tag className={cn(styles[level], className)}>{children}</Tag>;
}
