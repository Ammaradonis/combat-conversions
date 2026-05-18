"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  X,
} from "lucide-react";

import { cn } from "../lib/cn";

export const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition duration-200 ease-[var(--ease-primary)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-accent text-bg shadow-soft hover:-translate-y-0.5 hover:bg-accent/90",
        destructive: "bg-oxblood text-bg hover:bg-oxblood/90",
        outline: "border border-border bg-transparent text-fg hover:bg-accent-soft",
        secondary: "bg-accent-soft text-accent hover:bg-accent-soft/80",
        ghost: "text-fg hover:bg-accent-soft",
        link: "h-auto min-h-0 p-0 text-accent underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3",
        default: "h-10 px-4 py-2",
        lg: "h-12 px-6",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-11 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg shadow-soft transition placeholder:text-muted/70 focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 4, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    className={cn(
      "flex min-h-24 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg shadow-soft transition placeholder:text-muted/70 focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <span className="relative block">
      <select
        ref={ref}
        className={cn(
          "flex h-11 w-full appearance-none rounded-md border border-border bg-bg px-3 py-2 pr-10 text-sm text-fg shadow-soft transition focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </span>
  ),
);
Select.displayName = "Select";

export const SelectOption = React.forwardRef<HTMLOptionElement, React.OptionHTMLAttributes<HTMLOptionElement>>(
  (props, ref) => <option ref={ref} {...props} />,
);
SelectOption.displayName = "SelectOption";

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, defaultChecked = false, onCheckedChange, className, disabled, onClick, ...props }, ref) => {
    const [internal, setInternal] = React.useState(defaultChecked);
    const isChecked = checked ?? internal;
    return (
      <button
        ref={ref}
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        className={cn(
          "inline-flex h-6 w-11 items-center rounded-full border border-transparent bg-border p-0.5 transition data-[state=checked]:bg-accent disabled:opacity-50",
          className,
        )}
        data-state={isChecked ? "checked" : "unchecked"}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || disabled) return;
          const next = !isChecked;
          setInternal(next);
          onCheckedChange?.(next);
        }}
      >
        <span
          className="block size-5 rounded-full bg-bg shadow-soft transition-transform data-[state=checked]:translate-x-5"
          data-state={isChecked ? "checked" : "unchecked"}
        />
      </button>
    );
  },
);
Switch.displayName = "Switch";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, onCheckedChange, onChange, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        "size-4 rounded border border-border bg-bg accent-accent transition focus-visible:outline-2 focus-visible:outline-accent",
        className,
      )}
      {...props}
      onChange={(event) => {
        onChange?.(event);
        onCheckedChange?.(event.currentTarget.checked);
      }}
    />
  ),
);
Checkbox.displayName = "Checkbox";

type OverlayContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function createOverlayContext(name: string) {
  const Context = React.createContext<OverlayContextValue | null>(null);
  function useOverlayContext() {
    const value = React.useContext(Context);
    if (!value) throw new Error(`${name} components must be used inside ${name}.`);
    return value;
  }
  return [Context, useOverlayContext] as const;
}

const [DialogContext, useDialogContext] = createOverlayContext("Dialog");

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const actualOpen = open ?? internalOpen;
  const setOpen = React.useCallback(
    (value: React.SetStateAction<boolean>) => {
      const next = typeof value === "function" ? value(actualOpen) : value;
      setInternalOpen(next);
      onOpenChange?.(next);
    },
    [actualOpen, onOpenChange],
  );
  return <DialogContext.Provider value={{ open: actualOpen, setOpen }}>{children}</DialogContext.Provider>;
}

export const DialogTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { setOpen } = useDialogContext();
  return <Button ref={ref} variant="outline" {...props} onClick={(event) => {
    props.onClick?.(event);
    if (!event.defaultPrevented) setOpen(true);
  }} />;
});
DialogTrigger.displayName = "DialogTrigger";

export function DialogContent({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  const { open, setOpen } = useDialogContext();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-fg/35 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative w-full max-w-lg rounded-lg border border-border bg-bg p-6 text-fg shadow-overlay",
          className,
        )}
      >
        <button
          type="button"
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-md p-1 text-muted hover:bg-accent-soft hover:text-fg"
          onClick={() => setOpen(false)}
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-5 space-y-2", className)} {...props} />
);
export const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-6 flex justify-end gap-3", className)} {...props} />
);
export const DialogTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn("text-xl font-semibold", className)} {...props} />
);
export const DialogDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm text-muted", className)} {...props} />
);
export const DialogClose = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { setOpen } = useDialogContext();
  return <Button ref={ref} variant="ghost" {...props} onClick={(event) => {
    props.onClick?.(event);
    if (!event.defaultPrevented) setOpen(false);
  }} />;
});
DialogClose.displayName = "DialogClose";

const [DrawerContext, useDrawerContext] = createOverlayContext("Drawer");

export function Drawer({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const actualOpen = open ?? internalOpen;
  const setOpen = React.useCallback(
    (value: React.SetStateAction<boolean>) => {
      const next = typeof value === "function" ? value(actualOpen) : value;
      setInternalOpen(next);
      onOpenChange?.(next);
    },
    [actualOpen, onOpenChange],
  );
  return <DrawerContext.Provider value={{ open: actualOpen, setOpen }}>{children}</DrawerContext.Provider>;
}

export const DrawerTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { setOpen } = useDrawerContext();
  return <Button ref={ref} variant="outline" {...props} onClick={(event) => {
    props.onClick?.(event);
    if (!event.defaultPrevented) setOpen(true);
  }} />;
});
DrawerTrigger.displayName = "DrawerTrigger";

export function DrawerContent({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  const { open, setOpen } = useDrawerContext();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-fg/35 px-3 pb-3 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className={cn("relative w-full rounded-lg border border-border bg-bg p-5 shadow-overlay", className)}
      >
        <button type="button" className="absolute right-4 top-4 text-muted" onClick={() => setOpen(false)}>
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

export const DrawerHeader = DialogHeader;
export const DrawerFooter = DialogFooter;
export const DrawerTitle = DialogTitle;
export const DrawerDescription = DialogDescription;
export const DrawerClose = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { setOpen } = useDrawerContext();
  return <Button ref={ref} variant="ghost" {...props} onClick={(event) => {
    props.onClick?.(event);
    if (!event.defaultPrevented) setOpen(false);
  }} />;
});
DrawerClose.displayName = "DrawerClose";

type MenuContextValue = OverlayContextValue & { triggerId: string };
const MenuContext = React.createContext<MenuContextValue | null>(null);
function useMenuContext() {
  const value = React.useContext(MenuContext);
  if (!value) throw new Error("DropdownMenu components must be used inside DropdownMenu.");
  return value;
}

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const triggerId = React.useId();
  return <MenuContext.Provider value={{ open, setOpen, triggerId }}>{children}</MenuContext.Provider>;
}

export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { open, setOpen, triggerId } = useMenuContext();
  return (
    <Button
      ref={ref}
      id={triggerId}
      variant="ghost"
      aria-expanded={open}
      aria-haspopup="menu"
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) setOpen((value) => !value);
      }}
    />
  );
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

export function DropdownMenuContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const { open, triggerId } = useMenuContext();
  if (!open) return null;
  return (
    <div
      role="menu"
      aria-labelledby={triggerId}
      className={cn("absolute z-40 mt-2 min-w-48 rounded-md border border-border bg-bg p-1 shadow-overlay", className)}
      {...props}
    />
  );
}
export const DropdownMenuItem = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "ghost", ...props }, ref) => (
    <Button ref={ref} variant={variant} className={cn("h-9 w-full justify-start px-2", className)} {...props} />
  ),
);
DropdownMenuItem.displayName = "DropdownMenuItem";
export const DropdownMenuSeparator = ({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) => (
  <hr className={cn("my-1 border-0 border-t border-border", className)} {...props} />
);
export const DropdownMenuLabel = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-2 py-1.5 text-xs font-semibold uppercase text-muted", className)} {...props} />
);

const PopoverContext = React.createContext<OverlayContextValue | null>(null);
function usePopoverContext() {
  const value = React.useContext(PopoverContext);
  if (!value) throw new Error("Popover components must be used inside Popover.");
  return value;
}
export function Popover({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return <PopoverContext.Provider value={{ open, setOpen }}>{children}</PopoverContext.Provider>;
}
export const PopoverTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { setOpen } = usePopoverContext();
  return <Button ref={ref} variant="outline" {...props} onClick={(event) => {
    props.onClick?.(event);
    if (!event.defaultPrevented) setOpen((value) => !value);
  }} />;
});
PopoverTrigger.displayName = "PopoverTrigger";
export function PopoverContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const { open } = usePopoverContext();
  if (!open) return null;
  return (
    <div className={cn("absolute z-40 mt-2 w-72 rounded-md border border-border bg-bg p-4 shadow-overlay", className)} {...props} />
  );
}

export function Tooltip({ children }: { children: React.ReactNode }) {
  return <span className="group relative inline-flex">{children}</span>;
}
export const TooltipTrigger = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export const TooltipContent = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    role="tooltip"
    className={cn(
      "pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-40 hidden -translate-x-1/2 rounded-md bg-fg px-2 py-1 text-xs text-bg shadow-overlay group-hover:block group-focus-within:block",
      className,
    )}
    {...props}
  />
);

type TabsContextValue = {
  value: string;
  setValue: (value: string) => void;
};
const TabsContext = React.createContext<TabsContextValue | null>(null);
function useTabsContext() {
  const value = React.useContext(TabsContext);
  if (!value) throw new Error("Tabs components must be used inside Tabs.");
  return value;
}
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  children,
  className,
}: {
  value?: string;
  defaultValue: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const actualValue = value ?? internalValue;
  const setValue = React.useCallback(
    (next: string) => {
      setInternalValue(next);
      onValueChange?.(next);
    },
    [onValueChange],
  );
  return (
    <TabsContext.Provider value={{ value: actualValue, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}
export const TabsList = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div role="tablist" className={cn("inline-flex rounded-md border border-border bg-bg p-1 shadow-soft", className)} {...props} />
);
export function TabsTrigger({
  value,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const { value: selected, setValue } = useTabsContext();
  return (
    <button
      role="tab"
      type="button"
      data-state={selected === value ? "active" : "inactive"}
      className={cn(
        "rounded-md px-3 py-1.5 text-sm text-muted transition data-[state=active]:bg-accent data-[state=active]:text-bg",
        className,
      )}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) setValue(value);
      }}
      {...props}
    />
  );
}
export function TabsContent({
  value,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { value: string }) {
  const { value: selected } = useTabsContext();
  if (selected !== value) return null;
  return <div role="tabpanel" className={cn("mt-4", className)} {...props} />;
}

export const Separator = React.forwardRef<HTMLHRElement, React.HTMLAttributes<HTMLHRElement>>(
  ({ className, ...props }, ref) => <hr ref={ref} className={cn("border-0 border-t border-border", className)} {...props} />,
);
Separator.displayName = "Separator";

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-md border border-border bg-bg text-fg shadow-soft", className)} {...props} />
);
export const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("space-y-1.5 p-5", className)} {...props} />
);
export const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-lg font-semibold leading-none", className)} {...props} />
);
export const CardDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm text-muted", className)} {...props} />
);
export const CardContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-5 pt-0", className)} {...props} />
);
export const CardFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex items-center p-5 pt-0", className)} {...props} />
);

export const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium", {
  variants: {
    variant: {
      default: "bg-accent text-bg",
      secondary: "bg-accent-soft text-accent",
      outline: "border border-border text-fg",
      destructive: "bg-oxblood text-bg",
    },
  },
  defaultVariants: { variant: "secondary" },
});
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export const Badge = ({ className, variant, ...props }: BadgeProps) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);

export const Avatar = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("relative inline-flex size-10 overflow-hidden rounded-full bg-accent-soft", className)} {...props} />
);
export const AvatarImage = ({ className, alt = "", ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
  <img alt={alt} className={cn("aspect-square size-full object-cover", className)} {...props} />
);
export const AvatarFallback = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("flex size-full items-center justify-center text-sm font-medium text-accent", className)} {...props} />
);

export const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("animate-pulse rounded-md bg-border", className)} {...props} />
);

export const Progress = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value?: number; max?: number }
>(({ className, value = 0, max = 100, ...props }, ref) => {
  const clamped = Math.max(0, Math.min(max, value));
  return (
    <div ref={ref} className={cn("h-2 w-full overflow-hidden rounded-full bg-accent-soft", className)} {...props}>
      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(clamped / max) * 100}%` }} />
    </div>
  );
});
Progress.displayName = "Progress";

export const Accordion = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("divide-y divide-border rounded-md border border-border", className)} {...props} />
);
export const AccordionItem = ({ className, ...props }: React.DetailsHTMLAttributes<HTMLDetailsElement>) => (
  <details className={cn("group", className)} {...props} />
);
export const AccordionTrigger = ({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <summary className={cn("flex cursor-pointer list-none items-center justify-between p-4 text-sm font-medium", className)} {...props}>
    {children}
    <ChevronDown className="size-4 text-muted transition group-open:rotate-180" />
  </summary>
);
export const AccordionContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-4 pb-4 text-sm text-muted", className)} {...props} />
);

export const Command = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("overflow-hidden rounded-md border border-border bg-bg shadow-overlay", className)} {...props} />
);
export const CommandInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <Input ref={ref} className={cn("rounded-none border-0 border-b border-border shadow-none", className)} {...props} />
  ),
);
CommandInput.displayName = "CommandInput";
export const CommandList = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("max-h-80 overflow-y-auto p-1", className)} {...props} />
);
export const CommandEmpty = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-3 py-6 text-center text-sm text-muted", className)} {...props} />
);
export const CommandGroup = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-1", className)} {...props} />
);
export const CommandItem = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "ghost", ...props }, ref) => (
    <Button ref={ref} variant={variant} className={cn("h-9 w-full justify-start px-2", className)} {...props} />
  ),
);
CommandItem.displayName = "CommandItem";
export const CommandSeparator = Separator;

export const Breadcrumb = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <nav aria-label="breadcrumb" className={className} {...props} />
);
export const BreadcrumbList = ({ className, ...props }: React.OlHTMLAttributes<HTMLOListElement>) => (
  <ol className={cn("flex flex-wrap items-center gap-1.5 text-sm text-muted", className)} {...props} />
);
export const BreadcrumbItem = ({ className, ...props }: React.LiHTMLAttributes<HTMLLIElement>) => (
  <li className={cn("inline-flex items-center gap-1.5", className)} {...props} />
);
export const BreadcrumbLink = ({ className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a className={cn("transition hover:text-fg", className)} {...props} />
);
export const BreadcrumbPage = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span aria-current="page" className={cn("font-medium text-fg", className)} {...props} />
);
export const BreadcrumbSeparator = ({ children = "/", className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span aria-hidden className={cn("text-muted/60", className)} {...props}>{children}</span>
);
export const BreadcrumbEllipsis = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span aria-hidden className={cn("flex size-5 items-center justify-center", className)} {...props}>
    <MoreHorizontal className="size-4" />
  </span>
);

export const Pagination = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <nav aria-label="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props} />
);
export const PaginationContent = ({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
  <ul className={cn("flex flex-row items-center gap-1", className)} {...props} />
);
export const PaginationItem = ({ className, ...props }: React.LiHTMLAttributes<HTMLLIElement>) => (
  <li className={className} {...props} />
);
export const PaginationLink = ({ className, isActive, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { isActive?: boolean }) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(buttonVariants({ variant: isActive ? "secondary" : "ghost", size: "icon" }), className)}
    {...props}
  />
);
export const PaginationPrevious = (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <PaginationLink aria-label="Previous page" className="w-auto px-3" {...props}>
    <ChevronLeft className="size-4" /> Previous
  </PaginationLink>
);
export const PaginationNext = (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <PaginationLink aria-label="Next page" className="w-auto px-3" {...props}>
    Next <ChevronRight className="size-4" />
  </PaginationLink>
);
export const PaginationEllipsis = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span aria-hidden className={cn("flex size-9 items-center justify-center", className)} {...props}>
    <MoreHorizontal className="size-4" />
  </span>
);

export const Table = React.forwardRef<HTMLTableElement, React.TableHTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-auto">
      <table ref={ref} className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  ),
);
Table.displayName = "Table";
export const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />,
);
TableHeader.displayName = "TableHeader";
export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />,
);
TableBody.displayName = "TableBody";
export const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tfoot ref={ref} className={cn("border-t bg-accent-soft font-medium", className)} {...props} />,
);
TableFooter.displayName = "TableFooter";
export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => <tr ref={ref} className={cn("border-b border-border transition hover:bg-accent-soft/50", className)} {...props} />,
);
TableRow.displayName = "TableRow";
export const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => <th ref={ref} className={cn("h-11 px-4 text-left align-middle font-medium text-muted", className)} {...props} />,
);
TableHead.displayName = "TableHead";
export const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => <td ref={ref} className={cn("p-4 align-middle", className)} {...props} />,
);
TableCell.displayName = "TableCell";
export const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
  ({ className, ...props }, ref) => <caption ref={ref} className={cn("mt-4 text-sm text-muted", className)} {...props} />,
);
TableCaption.displayName = "TableCaption";

export const Form = ({ className, ...props }: React.FormHTMLAttributes<HTMLFormElement>) => (
  <form className={cn("space-y-4", className)} {...props} />
);
export const FormItem = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("space-y-2", className)} {...props} />
);
export const FormLabel = ({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className={cn("text-sm font-medium text-fg", className)} {...props} />
);
export const FormControl = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={className} {...props} />
);
export const FormDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-xs text-muted", className)} {...props} />
);
export const FormMessage = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-xs font-medium text-oxblood", className)} {...props} />
);

export type ToastIntent = "default" | "success" | "destructive";
export type ToastPayload = {
  title: string;
  description?: string;
  intent?: ToastIntent;
};
const toastEvent = "cc:toast";
export function toast(payload: ToastPayload) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<ToastPayload>(toastEvent, { detail: payload }));
  }
}
export function Toaster() {
  const [items, setItems] = React.useState<Array<ToastPayload & { id: number }>>([]);
  React.useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<ToastPayload>).detail;
      const id = Date.now();
      setItems((current) => [...current, { ...detail, id }]);
      window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4500);
    };
    window.addEventListener(toastEvent, handler);
    return () => window.removeEventListener(toastEvent, handler);
  }, []);
  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "rounded-md border border-border bg-bg p-4 text-sm shadow-overlay",
            item.intent === "success" && "border-accent",
            item.intent === "destructive" && "border-oxblood",
          )}
        >
          <div className="font-medium">{item.title}</div>
          {item.description ? <div className="mt-1 text-muted">{item.description}</div> : null}
        </div>
      ))}
    </div>
  );
}

export type CalendarProps = {
  month?: Date | undefined;
  selected?: Date | undefined;
  onSelect?: (date: Date) => void;
  className?: string;
};

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildMonthDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function Calendar({ month = new Date(), selected, onSelect, className }: CalendarProps) {
  const [visibleMonth, setVisibleMonth] = React.useState(() => new Date(month.getFullYear(), month.getMonth(), 1));
  const days = buildMonthDays(visibleMonth);
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(visibleMonth);
  return (
    <div className={cn("w-full rounded-md border border-border bg-bg p-4 shadow-soft", className)}>
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}>
          <ChevronLeft className="size-4" />
        </Button>
        <div className="font-display text-lg font-semibold">{monthLabel}</div>
        <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <div key={`${day}-${index}`} className="py-1">{day}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = day.getMonth() === visibleMonth.getMonth();
          const active = selected ? sameDay(selected, day) : false;
          return (
            <button
              key={day.toISOString()}
              type="button"
              aria-pressed={active}
              className={cn(
                "aspect-square rounded-full text-sm transition hover:bg-accent-soft",
                !inMonth && "text-muted/40",
                active && "bg-accent text-bg hover:bg-accent",
              )}
              onClick={() => onSelect?.(day)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DatePicker({ value, onChange, className }: { value?: Date; onChange?: (date: Date) => void; className?: string }) {
  const [selected, setSelected] = React.useState<Date | undefined>(value);
  const label = selected ? selected.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Pick a date";
  return (
    <Popover>
      <PopoverTrigger className={cn("w-full justify-between", className)}>
        {label}
        <ChevronDown className="size-4" />
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <Calendar
          selected={selected}
          onSelect={(date) => {
            setSelected(date);
            onChange?.(date);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight };
