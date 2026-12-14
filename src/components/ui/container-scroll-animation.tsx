import React, { useRef } from 'react';
import { useReducedMotion, useScroll, useTransform, motion, MotionValue } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * The frame the clip sits in, always under the title. 'laptop' (default): a wide 16:10-ish
 * screen. 'tablet': an iPad held upright (820 by 1180), shaped to the clip so nothing is cropped;
 * with `landscape`, from lg it lies on its side (1180 by 820) for a clip recorded that way.
 */
export type ContainerScrollDevice = 'laptop' | 'tablet';

export const ContainerScroll = ({
  titleComponent,
  children,
  device = 'laptop',
  landscape = false,
  companion,
}: {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
  device?: ContainerScrollDevice;
  /** A tablet only: from lg the iPad lies on its side, for a clip recorded at 1180 by 820. */
  landscape?: boolean;
  /**
   * A sideways tablet only: the same site on a phone (a 720 by 1558 clip), stood beside the iPad
   * at its height so the pair fills a wide screen. Pass it only from lg; below, the iPad alone
   * already fills the width.
   */
  companion?: React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pairRef = useRef<HTMLDivElement>(null);
  // An iPad with a phone beside it is too tall to share one screen with the title, so the pair
  // itself lies flat as it reaches the middle of the screen, a little low (55%) to clear the
  // floating nav; the title has been read on the way in. Anything else lies flat as its whole block
  // (title and device) is centred.
  const pair = device === 'tablet' && Boolean(companion && landscape);
  const { scrollYProgress } = useScroll({
    target: pair ? pairRef : containerRef,
    offset: pair ? ['start end', 'center 0.55'] : ['start end', 'center center'],
  });
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // A laptop rests at 90% on phones to fit its fixed height; a tablet is sized to the screen's
  // width and rests at full size, on the title's edge.
  const scaleDimensions = () => {
    if (device === 'tablet') return isMobile ? [0.9, 1] : [1.05, 1];
    return isMobile ? [0.7, 0.9] : [1.05, 1];
  };

  // Under reduced motion the device rests where the scroll would leave it: flat, at its settled
  // size, the title in place. Nothing rotates or scales as the page moves.
  const reduce = useReducedMotion();
  const settle = (from: number, to: number) => (reduce ? [to, to] : [from, to]);
  const [scaleFrom, scaleTo] = scaleDimensions();
  const rotate = useTransform(scrollYProgress, [0, 1], settle(20, 0));
  const scale = useTransform(scrollYProgress, [0, 1], settle(scaleFrom, scaleTo));
  // The title drifts up as a laptop settles under it; above a tablet it holds still.
  const translate = useTransform(scrollYProgress, [0, 1], settle(0, device === 'tablet' ? 0 : -100));

  // The tablet stacks under the title at every width. The column is as wide as the device from
  // lg, so the title's left edge stays on the device's; the title itself (w-0 min-w-full) never
  // widens it. From lg the padding is heavier on top, so when the device lies flat (the block's
  // middle at the screen's) the title sits clear of the floating nav. With a phone beside the
  // iPad, the band takes Container's gutters from lg and the pair is sized to the width inside
  // them (a size container, so the pair can measure it), as the Services section's content is.
  if (device === 'tablet') {
    return (
      <div
        className={cn(
          'relative flex items-center justify-center px-2 py-16 md:px-16 md:py-24 lg:pt-32 lg:pb-8',
          pair && 'lg:@container lg:px-8'
        )}
        ref={containerRef}
      >
        <div className="mx-auto grid w-full max-w-5xl gap-8 lg:w-fit lg:max-w-none" style={{ perspective: '1000px' }}>
          <Header translate={translate} titleComponent={titleComponent} className="mx-0 max-w-none lg:w-0 lg:min-w-full" />
          {pair ? (
            <DevicePair ref={pairRef} rotate={rotate} scale={scale} phone={companion}>
              {children}
            </DevicePair>
          ) : (
            <Card rotate={rotate} translate={translate} scale={scale} device="tablet" landscape={landscape}>
              {children}
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-[50rem] md:h-[65rem] flex items-center justify-center relative p-2 md:p-16"
      ref={containerRef}
    >
      <div
        className="py-8 md:py-28 w-full relative"
        style={{
          perspective: '1000px',
        }}
      >
        <Header translate={translate} titleComponent={titleComponent} />
        <Card rotate={rotate} translate={translate} scale={scale}>
          {children}
        </Card>
      </div>
    </div>
  );
};

/**
 * The title over the device: left-aligned to the frame's edge, drifting up as the frame
 * settles. Below md it takes the page gutter (with the p-2 above, 24px, as Container's px-6).
 */
export const Header = ({
  translate,
  titleComponent,
  className,
}: {
  translate: MotionValue<number>;
  titleComponent: React.ReactNode;
  className?: string;
}) => {
  return (
    <motion.div
      style={{
        translateY: translate,
      }}
      className={cn('max-w-5xl mx-auto px-4 md:px-0', className)}
    >
      {titleComponent}
    </motion.div>
  );
};

/**
 * The device: a flat zinc frame with a hairline edge, tilting flat as it scrolls in. The
 * radii are concentric (outer = screen + padding) and there is no drop shadow. The screen
 * is a quiet zinc surface that its content (a live site, an image) fills edge to edge, so
 * it reads as a screen, not a hole, while that content loads.
 *
 * The tablet's screen is exactly the clip's shape, so the clip shows whole. It sits on the
 * title's left edge, and on lg it is sized so the title and the device fit one screen under the
 * nav: upright, or on its side with `landscape`.
 */
export const Card = ({
  rotate,
  scale,
  children,
  device = 'laptop',
  landscape = false,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  children: React.ReactNode;
  device?: ContainerScrollDevice;
  landscape?: boolean;
}) => {
  const tablet = device === 'tablet';
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
      }}
      className={cn(
        'rounded-3xl border border-white/10 bg-zinc-900 p-2 md:rounded-[2rem]',
        tablet
          ? cn(
              'mx-4 w-[min(100%-2rem,26rem)] md:mx-0 md:w-[30rem] md:p-3',
              landscape
                ? 'lg:w-[min(64rem,max(40rem,calc((100svh-22rem)*1.439)))]'
                : 'lg:w-[max(18rem,min(28rem,calc((100svh-20rem)*0.6949)))]'
            )
          : 'max-w-5xl -mt-12 mx-auto h-[30rem] md:h-[40rem] w-full md:p-4'
      )}
    >
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-2xl bg-zinc-800 [&>*]:absolute [&>*]:inset-0 [&>*]:h-full [&>*]:w-full',
          tablet ? cn('aspect-[820/1180] md:rounded-[1.25rem]', landscape && 'lg:aspect-[1180/820]') : 'h-full'
        )}
      >
        {children}
      </div>
    </motion.div>
  );
};

// The pair's sizes, from lg. Each frame has 26px around its screen (a 1px edge and 12px of padding
// on each side). The phone's screen is as tall as the iPad's, (W - 26px) * 820/1180, and 720/1558
// of that wide, so the phone frame is (W - 26px) * 0.32114 + 26px wide and the two frames match in
// height. The pair is then W * 1.32114 + 2rem (the gap) + 17.65px wide, so the iPad's width W fills
// the band inside Container's gutters (100cqw, at most Container's 1600px less its 4rem of
// padding). Capped so the devices stand at most the screen's height less 10rem, room for the nav
// and a margin: the iPad's frame is about W * 820/1180 tall.
const PAIR_SIZE = {
  '--tablet-w': 'min(calc((min(100cqw, 96rem) - 2rem - 17.65px) / 1.32114), calc((100svh - 10rem) * 1.439))',
} as React.CSSProperties;

const FRAME = 'rounded-[2rem] border border-white/10 bg-zinc-900 p-3';
const SCREEN =
  'relative w-full overflow-hidden rounded-[1.25rem] bg-zinc-800 [&>*]:absolute [&>*]:inset-0 [&>*]:h-full [&>*]:w-full';

/**
 * The sideways iPad with the same site on a phone beside it, in the portfolio's zinc frames, tilting
 * flat together as they scroll in. Both screens are exactly their clips' shapes, so neither crops.
 */
const DevicePair = ({
  ref,
  rotate,
  scale,
  phone,
  children,
}: {
  ref: React.Ref<HTMLDivElement>;
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  phone: React.ReactNode;
  children: React.ReactNode;
}) => (
  <motion.div ref={ref} style={{ rotateX: rotate, scale, ...PAIR_SIZE }} className="flex items-start gap-8">
    <div className={cn(FRAME, 'w-[var(--tablet-w)]')}>
      <div className={cn(SCREEN, 'aspect-[1180/820]')}>{children}</div>
    </div>
    <div className={cn(FRAME, 'w-[calc((var(--tablet-w)-26px)*0.32114+26px)]')}>
      <div className={cn(SCREEN, 'aspect-[720/1558]')}>{phone}</div>
    </div>
  </motion.div>
);
