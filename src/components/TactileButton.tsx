import React, { forwardRef, useState } from 'react';

export interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  reduceMotion?: boolean;
  pressScale?: number;
  children: React.ReactNode;
}

/**
 * TactileButton simulates iOS UIButton / haptic press-down physics.
 * Immediately compresses to `scale(0.965)` on pointerdown and springs back on pointerup/cancel.
 */
export const TactileButton = forwardRef<HTMLButtonElement, TactileButtonProps>(
  function TactileButton(
    {
      reduceMotion = false,
      pressScale = 0.965,
      className = '',
      style,
      disabled,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
      children,
      ...rest
    },
    ref,
  ) {
    const [pressed, setPressed] = useState(false);

    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!disabled && !reduceMotion) {
        setPressed(true);
      }
      onPointerDown?.(e);
    };

    const handleRelease = (
      e: React.PointerEvent<HTMLButtonElement>,
      cb?: React.PointerEventHandler<HTMLButtonElement>,
    ) => {
      setPressed(false);
      cb?.(e);
    };

    return (
      <button
        ref={ref}
        {...rest}
        disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerUp={(e) => handleRelease(e, onPointerUp)}
        onPointerCancel={(e) => handleRelease(e, onPointerCancel)}
        onPointerLeave={(e) => handleRelease(e, onPointerLeave)}
        style={{
          transform: pressed && !reduceMotion ? `scale(${pressScale})` : 'scale(1)',
          transition: reduceMotion
            ? 'none'
            : 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, opacity 0.2s ease, box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
          ...style,
        }}
        className={`lg-focusable cursor-pointer select-none disabled:cursor-not-allowed ${className}`}
      >
        {children}
      </button>
    );
  },
);
