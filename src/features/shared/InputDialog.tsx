import Dialog from "@/ui/Dialog";
import { TextInput } from "@/ui/inputs";
import { Button } from "@/ui/primitives";
import React, { ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export interface InputDialogProps {
    open: boolean;
    title: ReactNode;
    label?: ReactNode;
    defaultInput?: string;
    multiline?: boolean;
    onConfirm: (value: string) => void;
    onClose: () => void;
}

const InputDialog: React.FC<InputDialogProps> = ({ open, title, label, defaultInput, multiline, onConfirm, onClose }) => {
    const { t } = useTranslation();
    const [input, setInput] = useState("");

    useEffect(() => {
        setInput(defaultInput ?? "");
    }, [defaultInput]);

    return (
        <Dialog
            maxWidth="sm"
            onClose={onClose}
            open={open}
            title={title}
            footer={
                <>
                    <div className="flex-1" />
                    <Button
                        onClick={onClose}
                        variant="ghost"
                    >
                        {t("terms.cancel")}
                    </Button>
                    <Button
                        onClick={() => {
                            onConfirm(input);
                            setInput(defaultInput ?? "");
                        }}
                        variant="primary"
                    >
                        {t("terms.save")}
                    </Button>
                </>
            }
        >
            <div>
                {label ? <label className="mb-1 block text-sm text-muted">{label}</label> : null}
                <TextInput
                    multiline={multiline}
                    onChange={setInput}
                    value={input}
                />
            </div>
        </Dialog>
    );
};

export default InputDialog;
