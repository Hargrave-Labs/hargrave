import type { ComponentPropsWithRef } from 'react';
import { cn } from '../../lib/utils';
import {
  bodyClasses,
  eyebrowClass,
  eyebrowTones,
  headingTones,
  leadClass,
  pageHeadingClass,
  sectionHeadingClass,
  subheadingClasses,
  textTones,
  type Tone,
} from './system';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p';

type HeadingProps = ComponentPropsWithRef<'h2'> & {
  /** 'paper' (default): ink. 'night': bone, for a NightBand or the hero. */
  tone?: Tone;
  /** The element to render. */
  as?: HeadingTag;
};

/** The page h1: Instrument Serif 400, balanced, fluid size. One per page. */
export function PageHeading({ tone = 'paper', as = 'h1', className, ...rest }: HeadingProps) {
  // Every allowed tag takes h2's props; typing it as one keeps the ref an HTMLElement.
  const Tag = as as 'h2';
  return <Tag className={cn(pageHeadingClass, headingTones[tone], className)} {...rest} />;
}

/** The section h2: Inter 600, text-3xl to 2.75rem, tracking -0.035em, leading 1.06, balanced, left-aligned. */
export function SectionHeading({ tone = 'paper', as = 'h2', className, ...rest }: HeadingProps) {
  const Tag = as as 'h2';
  return <Tag className={cn(sectionHeadingClass, headingTones[tone], className)} {...rest} />;
}

type SubheadingProps = HeadingProps & {
  /** 'md' (default): the h3 step under a section h2. 'sm': a compact card or list-item title. */
  size?: keyof typeof subheadingClasses;
};

/** The h3: one step down from the section h2, same family. */
export function Subheading({ tone = 'paper', size = 'md', as = 'h3', className, ...rest }: SubheadingProps) {
  const Tag = as as 'h3';
  return <Tag className={cn(subheadingClasses[size], headingTones[tone], className)} {...rest} />;
}

type EyebrowProps = ComponentPropsWithRef<'p'> & {
  /** 'paper' (default): emerald-700. 'night': emerald-300. */
  tone?: Tone;
  /** The element to render. Default 'p'; use a heading tag when it titles a group (the footer's columns). */
  as?: 'p' | 'span' | 'h2' | 'h3' | 'h4';
};

/**
 * The 11px label style: medium, tracking 0.2em, uppercase through CSS (the source string keeps
 * its case), emerald. Footer column headings only. Never above a section or page heading (no
 * eyebrows), and never a pill, badge, chip or status tag: DESIGN.md, The No Eyebrow Rule and
 * The No Status Tag Rule.
 */
export function Eyebrow({ tone = 'paper', as = 'p', className, ...rest }: EyebrowProps) {
  const Tag = as as 'p';
  return <Tag className={cn(eyebrowClass, eyebrowTones[tone], className)} {...rest} />;
}

type TextProps = ComponentPropsWithRef<'p'> & {
  /** 'paper' (default): zinc-600. 'night': white/65. */
  tone?: Tone;
};

/** The lead paragraph under a heading: 18px, light, at most 56ch. */
export function Lead({ tone = 'paper', className, ...rest }: TextProps) {
  return <p className={cn(leadClass, textTones[tone], className)} {...rest} />;
}

type BodyProps = TextProps & {
  /** 'base' (default): 16px. 'sm': 14px, for cards and lists. */
  size?: keyof typeof bodyClasses;
};

/** Body copy: Inter light, relaxed leading. */
export function Body({ tone = 'paper', size = 'base', className, ...rest }: BodyProps) {
  return <p className={cn(bodyClasses[size], textTones[tone], className)} {...rest} />;
}
