import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-[52px] w-full min-w-0 border border-line border-b-2 border-b-line-strong bg-[#16121f] px-4 text-base text-paper transition-colors outline-none placeholder:text-mist selection:bg-signal selection:text-ink",
        "focus-visible:border-b-signal focus-visible:outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40",
        "aria-invalid:border-b-scarlet",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-paper",
        className
      )}
      {...props}
    />
  )
}

export { Input }
