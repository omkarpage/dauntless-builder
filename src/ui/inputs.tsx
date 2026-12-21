import { Search } from "lucide-react";
import React, { ReactNode } from "react";

export interface ToggleProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: ReactNode;
    disabled?: boolean;
}

export const Checkbox: React.FC<ToggleProps> = ({ checked, onChange, label, disabled }) => (
    <label className={`inline-flex cursor-pointer items-center gap-2 text-sm text-fg ${disabled ? "opacity-50" : ""}`}>
        <input
            checked={checked}
            className="h-4 w-4 rounded border-border accent-accent"
            disabled={disabled}
            onChange={event => onChange(event.target.checked)}
            type="checkbox"
        />
        {label}
    </label>
);

export const Radio: React.FC<ToggleProps> = ({ checked, onChange, label, disabled }) => (
    <label className={`inline-flex cursor-pointer items-center gap-2 text-sm text-fg ${disabled ? "opacity-50" : ""}`}>
        <input
            checked={checked}
            className="h-4 w-4 border-border accent-accent"
            disabled={disabled}
            onChange={() => onChange(true)}
            type="radio"
        />
        {label}
    </label>
);

export interface SelectProps {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    className?: string;
}

export const Select: React.FC<SelectProps> = ({ value, onChange, options, className }) => (
    <select
        className={`input ${className ?? ""}`}
        onChange={event => onChange(event.target.value)}
        value={value}
    >
        {options.map(option => (
            <option
                key={option.value}
                value={option.value}
            >
                {option.label}
            </option>
        ))}
    </select>
);

export interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, placeholder }) => (
    <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
            className="input pl-9"
            onChange={event => onChange(event.target.value)}
            placeholder={placeholder}
            type="search"
            value={value}
        />
    </div>
);

export interface TextInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    multiline?: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({ value, onChange, placeholder, multiline }) => {
    if (multiline) {
        return (
            <textarea
                className="input min-h-[6rem] resize-y"
                onChange={event => onChange(event.target.value)}
                placeholder={placeholder}
                value={value}
            />
        );
    }

    return (
        <input
            className="input"
            onChange={event => onChange(event.target.value)}
            placeholder={placeholder}
            type="text"
            value={value}
        />
    );
};

export interface SegmentedControlOption<T> {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
}

export interface SegmentedControlProps<T> {
    value: T;
    onChange: (value: T) => void;
    options: SegmentedControlOption<T>[];
    className?: string;
}

export function SegmentedControl<T>({ value, onChange, options, className }: SegmentedControlProps<T>): React.ReactElement {
    return (
        <div
            className={`inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-surface p-1 ${className ?? ""}`}
            role="tablist"
        >
            {options.map(option => {
                const selected = option.value === value;
                return (
                    <button
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors
                            ${selected ? "bg-raised text-accent shadow-card" : "text-muted hover:text-fg"}`}
                        key={`${String(option.value)}`}
                        onClick={() => onChange(option.value)}
                        role="tab"
                        type="button"
                        aria-selected={selected}
                    >
                        {option.icon}
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
