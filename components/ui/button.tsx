import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Brandbook v4, page 15: buttons have straight corners and mono caps.
 * Signal red ("default") is the one red accent on a screen — use it once.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-3 whitespace-nowrap font-mono font-bold uppercase tracking-[0.16em] transition-colors outline-none disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-signal text-ink hover:bg-[#cc160e]",
        destructive: "border-[1.5px] border-scarlet text-scarlet hover:bg-scarlet hover:text-ink",
        outline: "border-[1.5px] border-paper text-paper hover:bg-paper hover:text-ink",
        secondary: "bg-[#231c2c] text-paper hover:bg-[#2e2539]",
        ghost: "text-paper/80 hover:bg-paper/5 hover:text-paper",
        link: "font-sans normal-case tracking-normal text-paper underline underline-offset-4 hover:text-paper/80",
      },
      size: {
        default: "h-12 px-6 text-[13px]",
        sm: "h-10 px-4 text-[12px]",
        lg: "h-[52px] px-7 text-[13px]",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
