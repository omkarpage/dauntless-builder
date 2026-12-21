import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert, X } from "lucide-react";
import React, { ReactNode } from "react";
import { match } from "ts-pattern";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md";
    startIcon?: ReactNode;
    endIcon?: ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = "secondary",
    size = "md",
    startIcon,
    endIcon,
    children,
    className,
    type = "button",
    ...props
}) => {
    const variantClasses = match(variant)
        .with("primary", () => "bg-accent text-accent-fg hover:opacity-90")
        .with("secondary", () => "border border-border bg-raised text-fg hover:border-accent/60")
        .with("ghost", () => "text-fg hover:bg-raised")
        .with("danger", () => "bg-error text-white hover:opacity-90")
        .exhaustive();

    const sizeClasses = match(size)
        .with("sm", () => "h-8 px-2.5 text-xs")
        .with("md", () => "h-10 px-4 text-sm")
        .exhaustive();

    return (
        <button
            className={`inline-flex select-none items-center justify-center gap-2 rounded-lg font-medium transition-colors
                disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${sizeClasses} ${className ?? ""}`}
            type={type}
            {...props}
        >
            {startIcon}
            {children}
            {endIcon}
        </button>
    );
};

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    label: string;
    children: ReactNode;
}

export const IconButton: React.FC<IconButtonProps> = ({ label, children, className, type = "button", ...props }) => (
    <button
        aria-label={label}
        className={`inline-flex h-9 w-9 select-none items-center justify-center rounded-lg text-muted transition-colors
            hover:bg-raised hover:text-fg disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ""}`}
        title={label}
        type={type}
        {...props}
    >
        {children}
    </button>
);

export interface CardProps {
    children?: ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className }) => (
    <div className={`card ${className ?? ""}`}>{children}</div>
);

export type ChipTone = "default" | "accent" | "success" | "warning" | "error";

export interface ChipProps {
    label: ReactNode;
    tone?: ChipTone;
    title?: string;
    onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({ label, tone = "default", title, onClick }) => {
    const toneClasses = match(tone)
        .with("default", () => "border-border bg-raised text-fg")
        .with("accent", () => "border-accent/40 bg-accent/10 text-accent")
        .with("success", () => "border-success/40 bg-success/10 text-success")
        .with("warning", () => "border-warning/40 bg-warning/10 text-warning")
        .with("error", () => "border-error/40 bg-error/10 text-error")
        .exhaustive();

    const classes = `chip ${toneClasses} ${onClick ? "cursor-pointer hover:border-accent/60" : ""}`;

    if (onClick) {
        return (
            <button
                className={classes}
                onClick={onClick}
                title={title}
                type="button"
            >
                {label}
            </button>
        );
    }

    return (
        <span
            className={classes}
            title={title}
        >
            {label}
        </span>
    );
};

export interface SpinnerProps {
    size?: number;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 24 }) => (
    <Loader2
        aria-label="Loading"
        className="animate-spin text-muted"
        size={size}
    />
);

export interface EmptyStateProps {
    icon?: ReactNode;
    title: ReactNode;
    children?: ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, children }) => (
    <div className="flex w-full flex-col items-center justify-center gap-2 px-4 py-8 text-center">
        {icon ? <div className="text-muted">{icon}</div> : null}
        <div className="text-base font-medium text-fg">{title}</div>
        {children ? <div className="text-sm text-muted">{children}</div> : null}
    </div>
);

export type AlertTone = "info" | "warning" | "error" | "success";

export interface AlertProps {
    tone: AlertTone;
    title?: ReactNode;
    children?: ReactNode;
    onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({ tone, title, children, onClose }) => {
    const toneClasses = match(tone)
        .with("info", () => "border-accent/40 bg-accent/10 text-fg")
        .with("warning", () => "border-warning/40 bg-warning/10 text-fg")
        .with("error", () => "border-error/40 bg-error/10 text-fg")
        .with("success", () => "border-success/40 bg-success/10 text-fg")
        .exhaustive();

    const icon = match(tone)
        .with("info", () => <Info className="h-5 w-5 text-accent" />)
        .with("warning", () => <TriangleAlert className="h-5 w-5 text-warning" />)
        .with("error", () => <CircleAlert className="h-5 w-5 text-error" />)
        .with("success", () => <CircleCheck className="h-5 w-5 text-success" />)
        .exhaustive();

    return (
        <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${toneClasses}`}
            role="alert"
        >
            {icon}
            <div className="flex-1">
                {title ? <div className="font-medium">{title}</div> : null}
                {children ? <div className="text-muted">{children}</div> : null}
            </div>
            {onClose ? (
                <IconButton
                    label="Close"
                    onClick={onClose}
                >
                    <X className="h-4 w-4" />
                </IconButton>
            ) : null}
        </div>
    );
};

export interface SectionTitleProps {
    children: ReactNode;
    actions?: ReactNode;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ children, actions }) => (
    <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-fg">{children}</h2>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
);

export interface TooltipProps {
    content: ReactNode;
    children: ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => (
    <span className="tooltip-host relative inline-flex">
        {children}
        <span
            className="tooltip"
            role="tooltip"
        >
            {content}
        </span>
    </span>
);
