import React from "react";
import { useTranslation } from "react-i18next";

export interface LinkBoxProps {
    translationKey: string;
    values?: Record<string, string>;
}

const LinkBox: React.FC<LinkBoxProps> = ({ translationKey, values }) => {
    const { t } = useTranslation();

    return (
        <div
            className="text-sm leading-relaxed text-muted [&_a]:text-accent [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: t(translationKey, values) }}
        />
    );
};

export interface ItemTextProps {
    text: string;
    className?: string;
}

export const ItemText: React.FC<ItemTextProps> = ({ text, className }) => (
    <span
        className={className}
        dangerouslySetInnerHTML={{
            __html: text.trim().replace(/\{\{NL}}/g, "<br/>"),
        }}
    />
);

export default LinkBox;
