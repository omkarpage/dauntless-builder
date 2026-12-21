import { useIsMobile } from "@/hooks/is-mobile";
import { IconButton } from "@/ui/primitives";
import { X } from "lucide-react";
import React, { ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

export interface DialogProps {
    open: boolean;
    onClose: () => void;
    title: ReactNode;
    children: ReactNode;
    maxWidth?: "sm" | "md" | "lg" | "xl";
    footer?: ReactNode;
}

const Dialog: React.FC<DialogProps> = ({ open, onClose, title, children, maxWidth = "md", footer }) => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    const maxWidthClasses = match(maxWidth)
        .with("sm", () => "max-w-md")
        .with("md", () => "max-w-2xl")
        .with("lg", () => "max-w-4xl")
        .with("xl", () => "max-w-6xl")
        .exhaustive();

    return (
        <div className="fixed inset-0 z-50 flex">
            <div
                aria-hidden="true"
                className="animate-overlay-fade-in absolute inset-0 bg-black/60"
                onClick={onClose}
            />

            <div
                aria-modal="true"
                className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden bg-surface shadow-pop
                    ${isMobile ? "mt-auto animate-sheet-up rounded-t-2xl border-t border-border" : `animate-dialog-pop-in mx-auto my-auto rounded-2xl border border-border ${maxWidthClasses}`}
                `}
                role="dialog"
            >
                <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
                    <div className="text-lg font-semibold text-fg">{title}</div>
                    <IconButton
                        label={t("terms.close")}
                        onClick={onClose}
                    >
                        <X className="h-5 w-5" />
                    </IconButton>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>

                {footer ? <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-4">{footer}</div> : null}
            </div>
        </div>
    );
};

export default Dialog;
