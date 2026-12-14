import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import {
  checkboxControlClass,
  checkboxControlTones,
  checkboxMarkTones,
  fieldControlClass,
  fieldControlTones,
  fieldInvalidTones,
  fieldLabelClass,
  fieldLabelTones,
  headingTones,
  mutedTones,
  type Tone,
} from './system';

/**
 * An invalid control's frame, on top of fieldInvalidTones: the border doubles to 2px in the
 * heading ink (ink on paper, bone on night), and the padding gives back the extra pixel so the
 * text doesn't move. It stays visible under the emerald focus ring, so a field with an error
 * never looks like one that's only focused.
 */
const invalidFrameTones: Record<Tone, string> = {
  paper: 'border-2 border-ink px-[15px]',
  night: 'border-2 border-bone px-[15px]',
};
/** The checkbox's version: the same 2px border, no padding to give back. */
const invalidBoxTones: Record<Tone, string> = { paper: 'border-2 border-ink', night: 'border-2 border-bone' };

interface FieldOwnProps {
  /** The visible label, tied to the control. */
  label: ReactNode;
  /** Optional help text under the control, announced with it (aria-describedby). */
  hint?: ReactNode;
  /**
   * What's wrong with the value, shown under the control. Marks the control aria-invalid and
   * ties the message to it, so it's read out when the control takes focus.
   */
  error?: ReactNode;
  /** Classes for the wrapper (grid spans, spacing). */
  className?: string;
  /** Classes for the control itself (rows height, a wider padding). */
  controlClassName?: string;
  /** Classes for the label (a one-question form sets the question large). */
  labelClassName?: string;
  /**
   * For a text input: true shows an emerald tick inside the control once the value passes its
   * check. Only ever good news; errors still wait for a send. Leave undefined for no tick.
   */
  valid?: boolean;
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

const OWN_KEYS = [
  'label',
  'hint',
  'error',
  'className',
  'controlClassName',
  'labelClassName',
  'valid',
  'as',
  'id',
  'tone',
] as const;

/** The props that go to the control: everything but the field's own. */
function controlProps<T extends FieldProps>(props: T) {
  const rest: Record<string, unknown> = { ...props };
  for (const key of OWN_KEYS) delete rest[key];
  return rest as Omit<T, (typeof OWN_KEYS)[number]>;
}

/** The ids a control is described by (hint, then error), and its invalid flag. */
function describedBy(id: string, hint: ReactNode, error: ReactNode) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return {
    'aria-describedby': ids.length > 0 ? ids.join(' ') : undefined,
    'aria-invalid': error ? true : undefined,
  } as const;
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

/** The tick inside a text input whose value passes: emerald, scaling up from 0.6 as it fades in. */
function ValidTick({ tone, shown }: { tone: Tone; shown: boolean }) {
  return (
    <svg
      className={cn(
        'pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2',
        'transition-[opacity,scale] duration-300 ease-[var(--ease-out)]',
        tone === 'night' ? 'text-emerald-300' : 'text-emerald-700',
        shown ? 'scale-100 opacity-100' : 'scale-60 opacity-0'
      )}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.25}
      aria-hidden="true"
      focusable="false"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

/**
 * A field's error: a stroked alert icon and the message at 16px in the heading ink (ink on
 * paper, bone on night). No red: the site's one hue is emerald, so the message, the icon and
 * the 2px border carry the state.
 */
export function FieldError({ id, tone, children }: { id: string; tone: Tone; children: ReactNode }) {
  return (
    <p id={id} className={cn('mt-2 flex items-start gap-2 text-base leading-6', headingTones[tone])}>
      <svg
        className="mt-0.5 size-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
        aria-hidden="true"
        focusable="false"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4.5m0 3.25h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

/**
 * The one form field: a visible label above a 48px control with a 1px border, rounded-xl,
 * and the emerald ring on focus. With an error the border doubles to 2px in the heading ink,
 * under the ring when focused. tone picks the ground: white on paper (default), a faint
 * lift on night. `as` picks the control:
 * 'input' (default), 'select' (with its options as children) or 'textarea'. Every other
 * prop (name, type, required, placeholder, defaultValue, rows, ref...) goes to the control.
 * Without an id, one is generated so the label stays tied to the control.
 */
export function Field(props: FieldProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const tone = props.tone ?? 'paper';
  const described = describedBy(id, props.hint, props.error);
  const invalid = Boolean(props.error);
  const controlClass = cn(
    fieldControlClass,
    fieldControlTones[tone],
    invalid && fieldInvalidTones[tone],
    invalid && invalidFrameTones[tone]
  );

  let control: ReactNode;
  if (props.as === 'select') {
    control = (
      <div className="relative">
        <select
          {...controlProps(props)}
          id={id}
          {...described}
          className={cn(controlClass, 'cursor-pointer appearance-none pr-11', invalid && 'pr-[43px]', props.controlClassName)}
        />
        <Chevron tone={tone} />
      </div>
    );
  } else if (props.as === 'textarea') {
    control = (
      <textarea
        {...controlProps(props)}
        id={id}
        {...described}
        className={cn(controlClass, 'resize-y py-3 leading-relaxed', invalid && 'py-[11px]', props.controlClassName)}
      />
    );
  } else if (props.valid === undefined) {
    control = (
      <input
        {...controlProps(props)}
        id={id}
        {...described}
        className={cn(controlClass, props.controlClassName)}
      />
    );
  } else {
    control = (
      <div className="relative">
        <input
          {...controlProps(props)}
          id={id}
          {...described}
          className={cn(controlClass, 'pr-12', invalid && 'pr-[47px]', props.controlClassName)}
        />
        <ValidTick tone={tone} shown={props.valid} />
      </div>
    );
  }

  return (
    <div className={props.className}>
      <label htmlFor={id} className={cn(fieldLabelClass, fieldLabelTones[tone], props.labelClassName)}>
        {props.label}
      </label>
      {control}
      {props.hint && (
        <p id={`${id}-hint`} className={cn('mt-2 text-sm', mutedTones[tone])}>
          {props.hint}
        </p>
      )}
      {props.error && (
        <FieldError id={`${id}-error`} tone={tone}>
          {props.error}
        </FieldError>
      )}
    </div>
  );
}

export type CheckboxFieldProps = Omit<FieldOwnProps, 'controlClassName'> &
  Omit<ComponentPropsWithRef<'input'>, 'className' | 'type'>;

/**
 * The checkbox: a 20px box at 6px radius beside its label, the whole row (44px or more) a
 * click target. Checked fills with the ground's pill colour (ink on paper, bone on night).
 * The label may hold links; they open on their own and don't tick the box.
 */
export function CheckboxField({ label, hint, error, className, tone = 'paper', id: ownId, ...rest }: CheckboxFieldProps) {
  const generatedId = useId();
  const id = ownId ?? generatedId;

  return (
    <div className={className}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
        <span className="relative mt-0.5 flex size-5 shrink-0">
          <input
            {...rest}
            type="checkbox"
            id={id}
            {...describedBy(id, hint, error)}
            className={cn(
              checkboxControlClass,
              checkboxControlTones[tone],
              error && fieldInvalidTones[tone],
              error && invalidBoxTones[tone]
            )}
          />
          <svg
            className={cn(
              'pointer-events-none absolute inset-0 m-auto size-3.5 opacity-0 transition-opacity duration-150 ease-[var(--ease-out)] peer-checked:opacity-100',
              checkboxMarkTones[tone]
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
            aria-hidden="true"
            focusable="false"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <span className={cn('text-sm leading-relaxed', fieldLabelTones[tone])}>{label}</span>
      </label>
      {hint && (
        <p id={`${id}-hint`} className={cn('mt-1 pl-8 text-sm', mutedTones[tone])}>
          {hint}
        </p>
      )}
      {error && (
        <div className="pl-8">
          <FieldError id={`${id}-error`} tone={tone}>
            {error}
          </FieldError>
        </div>
      )}
    </div>
  );
}
