"use client";

import { useRef } from "react";

interface OtpInputProps {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
}

export default function OtpInput({
    value,
    onChange,
    disabled = false,
}: OtpInputProps) {
    const inputs = useRef<Array<HTMLInputElement | null>>([]);

    const digits = Array.from(
        { length: 6 },
        (_, index) => value[index] || ""
    );

    function handleChange(index: number, input: string) {
        const cleaned = input.replace(/\D/g, "");

        if (!cleaned) {
            const next = Array.from(
                { length: 6 },
                (_, position) => value[position] || ""
            );
            next[index] = "";
            onChange(next.join(""));
            return;
        }

        const next = Array.from(
            { length: 6 },
            (_, position) => value[position] || ""
        );

        if (cleaned.length > 1) {
            const pasted = cleaned.slice(0, 6);
            onChange(pasted);

            inputs.current[
                Math.min(pasted.length, 5)
            ]?.focus();

            return;
        }

        next[index] = cleaned.slice(-1);
        const result = next.join("").slice(0, 6);

        onChange(result);

        if (index < 5) {
            inputs.current[index + 1]?.focus();
        }
    }

    function handleKeyDown(
        index: number,
        event: React.KeyboardEvent<HTMLInputElement>
    ) {
        if (
            event.key === "Backspace" &&
            !digits[index] &&
            index > 0
        ) {
            inputs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowLeft" && index > 0) {
            inputs.current[index - 1]?.focus();
        }

        if (event.key === "ArrowRight" && index < 5) {
            inputs.current[index + 1]?.focus();
        }
    }

    return (
        <div className="flex justify-between gap-2">
            {digits.map((digit, index) => (
                <input
                    key={index}
                    ref={(element) => {
                        inputs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    value={digit}
                    disabled={disabled}
                    onChange={(event) =>
                        handleChange(index, event.target.value)
                    }
                    onKeyDown={(event) =>
                        handleKeyDown(index, event)
                    }
                    onFocus={(event) => event.target.select()}
                    aria-label={`OTP digit ${index + 1}`}
                    className="h-12 w-full min-w-0 rounded-lg border border-gray-300 bg-white text-center text-lg font-semibold text-gray-800 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-teal-100 disabled:bg-gray-100"
                />
            ))}
        </div>
    );
}