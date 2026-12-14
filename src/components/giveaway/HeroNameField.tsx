import { useId } from 'react';
import { Action } from '../ui/Action';

/**
 * The hero's one action: the form's first question, asked early. What they type shows up in the
 * prize picture as they type, and the entry form opens on the next question with it filled in.
 * On phones the field and the pill stack; from 640px they share one pill-shaped field, which
 * takes the focus ring as a whole.
 */
export function HeroNameField({
  value,
  onChange,
  onStart,
}: {
  value: string;
  onChange: (name: string) => void;
  onStart: () => void;
}) {
  const id = useId();
  return (
    <form
      className="gw-cta mt-[clamp(1.25rem,4svh,2.25rem)] w-full max-w-[34rem]"
      onSubmit={(e) => {
        e.preventDefault();
        onStart();
      }}
    >
      <label htmlFor={id} className="mb-2.5 block text-sm font-medium text-white/85">
        Your business name
      </label>
      {/* From 640px the wrapper is the field, so it takes the 2px Emerald Glow ring while the input
          has focus (not when the pill does: the pill has its own ring). The colour is set at rest
          and only the width switches, so the ring never fades in from another colour. */}
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:border sm:border-white/20 sm:bg-white/[0.04] sm:p-1.5 sm:pl-6 sm:outline-emerald-300 sm:transition-[border-color] sm:hover:border-white/30 sm:has-[input:focus-visible]:outline-2 sm:has-[input:focus-visible]:outline-offset-2">
        <input
          id={id}
          name="business_name"
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          autoComplete="organization"
          enterKeyHint="go"
          maxLength={120}
          placeholder="e.g. Coastline Plumbing"
          className="h-12 w-full min-w-0 rounded-xl border border-white/20 bg-white/[0.04] px-4 text-base text-white placeholder:text-white/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:h-10 sm:flex-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:focus-visible:outline-none"
        />
        <Action type="submit" tone="night" className="shrink-0">
          Enter the giveaway
        </Action>
      </div>
    </form>
  );
}
