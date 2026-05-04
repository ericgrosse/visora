import React, { useEffect, useRef, useState } from 'react';

export default function Slider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  onInteractionStart,
  onInteractionEnd,
  suffix = ''
}) {
  const [localValue, setLocalValue] = useState(value);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!draggingRef.current) {
      setLocalValue(value);
    }
  }, [value]);

  const handleInput = (event) => {
    const next = Number(event.currentTarget.value);
    setLocalValue(next);
    onChange(next);
  };

  const start = () => {
    draggingRef.current = true;
    onInteractionStart?.();
  };

  const end = () => {
    draggingRef.current = false;
    onInteractionEnd?.();
  };

  return (
    <label className="sliderRow">
      <span>
        {label}
        <b>{Number(localValue).toFixed(step >= 1 ? 0 : 2)}{suffix}</b>
      </span>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={localValue}
        onInput={handleInput}
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={end}
        onBlur={end}
      />
    </label>
  );
}
