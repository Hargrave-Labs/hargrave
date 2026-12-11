import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { fieldControlClass, fieldControlTones, fieldLabelClass, fieldLabelTones, mutedTones, type Tone } from './system';

interface FieldOwnProps {
  /** The visible label, tied to the control. */
  label: ReactNode;
  /** Optional help text under the control, announced with it (aria-describedby). */
  hint?: ReactNode;
  /** Classes for the wrapper (grid spans, spacing). */
  className?: string;
  /** Classes for the control itself (rows height, a wider padding). */
  controlClassName?: string;
  /** The ground the field sits on. Default 'paper'. */
  tone?: Tone;
}

export type InputFieldProps = FieldOwnProps &
  Omit<ComponentPropsWithRef<'input'>, 'className'> & { as?: 'input' };
export type SelectFieldProps = FieldOwnProps &
  Omit<ComponentPropsWithRef<'select'>, 'className'> & { as: 'select' };
export type TextareaFieldProps = FieldOwnProps &
  Omit<ComponentPropsWithRef<'textarea'>, 'className'> & { as: 'textarea' };

export type FieldProps = InputFieldProps | SelectFieldProps | TextareaFieldProps;

const OWN_KEYS = ['label', 'hint', 'className', 'controlClassName', 'as', 'id', 'tone'] as const;

/** The props that go to the control: everything but the field's own. */
function controlProps<T extends FieldProps>(props: T) {
  const rest: Record<string, unknown> = { ...props };
  for (const key of OWN_KEYS) delete rest[key];
  return rest as Omit<T, (typeof OWN_KEYS)[number]>;
}

function Chevron({ tone }: { tone: Tone }) {
  return (
    <svg
      className={cn('pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2', mutedTones[tone])}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
      focusable="false"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}

/**
 * The one form field: a visible label above a 48px control with a 1px border, rounded-xl,
 * and the emerald ring on focus. tone picks the ground: white on paper (default), a faint
 * lift on night. `as` picks the control:
 * 'input' (default), 'select' (with its options as children) or 'textarea'. Every other
 * prop (name, type, required, placeholder, defaultValue, rows, ref...) goes to the control.
 * Without an id, one is generated so the label stays tied to the control.
 */
export function Field(props: FieldProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const hintId = props.hint ? `${id}-hint` : undefined;
  const tone = props.tone ?? 'paper';
  const controlClass = cn(fieldControlClass, fieldControlTones[tone]);

  let control: ReactNode;
  if (props.as === 'select') {
    control = (
      <div className="relative">
        <select
          {...controlProps(props)}
          id={id}
          aria-describedby={hintId}
          className={cn(controlClass, 'cursor-pointer appearance-none pr-11', props.controlClassName)}
        />
        <Chevron tone={tone} />
      </div>
    );
  } else if (props.as === 'textarea') {
    control = (
      <textarea
        {...controlProps(props)}
        id={id}
        aria-describedby={hintId}
        className={cn(controlClass, 'resize-y py-3 leading-relaxed', props.controlClassName)}
      />
    );
  } else {
    control = (
      <input
        {...controlProps(props)}
        id={id}
        aria-describedby={hintId}
        className={cn(controlClass, props.controlClassName)}
      />
    );
  }

  return (
    <div className={props.className}>
      <label htmlFor={id} className={cn(fieldLabelClass, fieldLabelTones[tone])}>
        {props.label}
      </label>
      {control}
      {props.hint && (
        <p id={hintId} className={cn('mt-2 text-sm', mutedTones[tone])}>
          {props.hint}
        </p>
      )}
    </div>
  );
}
