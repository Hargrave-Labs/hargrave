import React, { useRef } from 'react';
import { useScroll, useTransform, motion, MotionValue } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * The frame the clip sits in. 'laptop' (default): a wide 16:10-ish screen under the title.
 * 'tablet': an iPad held upright (820 by 1180), shaped to the clip so nothing is cropped; beside
 * the title from lg, under it below that.
 */
export type ContainerScrollDevice = 'laptop' | 'tablet';

export const ContainerScroll = ({
  titleComponent,
  children,
  device = 'laptop',
}: {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
  device?: ContainerScrollDevice;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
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

  const rotate = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());
  // The title drifts up as a laptop settles under it; beside or above a tablet it holds still.
  const translate = useTransform(scrollYProgress, [0, 1], [0, device === 'tablet' ? 0 : -100]);

  if (device === 'tablet') {
    return (
      <div className="relative flex items-center justify-center px-2 py-16 md:px-16 md:py-24 lg:min-h-[60rem]" ref={containerRef}>
        <div
          className="mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16"
          style={{ perspective: '1000px' }}
        >
          <Header translate={translate} titleComponent={titleComponent} className="mx-0 max-w-none" />
          <Card rotate={rotate} translate={translate} scale={scale} device="tablet">
            {children}
          </Card>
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
 * title's left edge when stacked, and on lg its height leaves room for the nav on short screens.
 */
export const Card = ({
  rotate,
  scale,
  children,
  device = 'laptop',
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  children: React.ReactNode;
  device?: ContainerScrollDevice;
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
          ? 'mx-4 w-[min(100%-2rem,26rem)] md:mx-0 md:w-[30rem] md:p-3 lg:w-[min(28rem,calc((100svh-11rem)*0.6949))]'
          : 'max-w-5xl -mt-12 mx-auto h-[30rem] md:h-[40rem] w-full md:p-4'
      )}
    >
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-2xl bg-zinc-800 [&>*]:absolute [&>*]:inset-0 [&>*]:h-full [&>*]:w-full',
          tablet ? 'aspect-[820/1180] md:rounded-[1.25rem]' : 'h-full'
        )}
      >
        {children}
      </div>
    </motion.div>
  );
};
