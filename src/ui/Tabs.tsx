import React, { ReactNode } from "react";

export interface TabItem {
    key: string;
    label: ReactNode;
    disabled?: boolean;
}

export interface TabsProps {
    tabs: TabItem[];
    activeKey: string;
    onChange: (key: string) => void;
    className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeKey, onChange, className }) => (
    <div
        className={`flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-border ${className ?? ""}`}
        role="tablist"
    >
        {tabs.map(tab => {
            const active = tab.key === activeKey;
            return (
                <button
                    className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors
                        ${active ? "border-accent text-accent" : "border-transparent text-muted hover:text-fg"}
                        ${tab.disabled ? "cursor-not-allowed opacity-50" : ""}`}
                    disabled={tab.disabled}
                    key={tab.key}
                    onClick={() => onChange(tab.key)}
                    role="tab"
                    type="button"
                    aria-selected={active}
                >
                    {tab.label}
                </button>
            );
        })}
    </div>
);

export default Tabs;
