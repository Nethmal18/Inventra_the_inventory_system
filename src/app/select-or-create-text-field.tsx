"use client";

import { useMemo, useState } from "react";

const OTHER_VALUE = "__other__";

type SelectOrCreateTextFieldProps = {
  name: string;
  label: string;
  selectId: string;
  values: string[];
  inputClassName: string;
  placeholder: string;
  emptyOptionLabel: string;
  otherOptionLabel: string;
};

export function SelectOrCreateTextField({
  name,
  label,
  selectId,
  values,
  inputClassName,
  placeholder,
  emptyOptionLabel,
  otherOptionLabel,
}: SelectOrCreateTextFieldProps) {
  const options = useMemo(() => values.filter(Boolean), [values]);
  const hasSuggestions = options.length > 0;
  const [selectedValue, setSelectedValue] = useState(
    hasSuggestions ? "" : OTHER_VALUE,
  );

  const showCustomInput = !hasSuggestions || selectedValue === OTHER_VALUE;

  return (
    <div className="space-y-4">
      {hasSuggestions ? (
        <label
          className="flex flex-col gap-2 text-sm text-muted"
          htmlFor={selectId}
        >
          <span className="font-medium text-foreground">{label}</span>
          <select
            id={selectId}
            value={selectedValue}
            onChange={(event) => setSelectedValue(event.target.value)}
            className={inputClassName}
          >
            <option value="">{emptyOptionLabel}</option>
            {options.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
            <option value={OTHER_VALUE}>{otherOptionLabel}</option>
          </select>
        </label>
      ) : null}

      {showCustomInput ? (
        <label
          className="flex flex-col gap-2 text-sm text-muted"
          htmlFor={`${selectId}-custom`}
        >
          <span className="font-medium text-foreground">
            {hasSuggestions ? `New ${label.toLowerCase()}` : label}
          </span>
          <input
            id={`${selectId}-custom`}
            name={name}
            type="text"
            className={inputClassName}
            placeholder={placeholder}
          />
        </label>
      ) : (
        <input type="hidden" name={name} value={selectedValue} />
      )}
    </div>
  );
}
