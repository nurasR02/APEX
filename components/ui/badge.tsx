import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Status chips (brandbook v4, page 15): mono caps with tracking, straight corners;
 * pills only on mobile. "default" is signal red — one per screen.
 */
const badgeVariants = cva(
  "inline-flex h-8 w-fit shrink-0 items-center gap-2 whitespace-nowrap px-3 font-mono text-[13px] font-bold uppercase tracking-[0.2em] max-md:rounded-full [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-signal text-ink",
        secondary: "bg-[#231c2c] text-paper",
        destructive: "border border-scarlet text-scarlet",
        outline: "border border-line-strong text-mist",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
