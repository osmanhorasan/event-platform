import * as React from "react";
import { cn } from "../lib/cn";
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-gray-500 focus-visible:ring-[3px] focus-visible:ring-black/20 dark:border-gray-800 dark:bg-black dark:placeholder:text-gray-400 dark:focus-visible:ring-white/20",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
