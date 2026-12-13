import { defineArrayMember, defineField, defineType } from 'sanity';

// A portfolio project: the card on the home page (a clip of the site's intro settling on its
// hero, played once) and the case study at /work/<slug>. The site reads the file fields as CDN URLs
// (src/lib/sanity.ts). Until a project's video is uploaded here, the site shows its bundled
// copy (src/data/work.ts) instead.

const VIDEO_ACCEPT = 'video/mp4,video/webm';

export default defineType({
  name: 'portfolioProject',
  title: 'Portfolio Project',
  type: 'document',
  groups: [
    { name: 'card', title: 'Card', default: true },
    { name: 'caseStudy', title: 'Case study' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'card',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The case study’s address: hargravelabs.com/work/<slug>.',
      type: 'slug',
      group: 'card',
      options: { source: 'title', maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: 'One sentence, shown on the card and under the case study’s title.',
      type: 'text',
      rows: 3,
      group: 'card',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'video',
      title: 'Hero video',
      description:
        'The site’s loading animation settling on its hero, recorded at laptop size (16:10 MP4, no sound, about 8 seconds, no scrolling). It plays once in the case study’s hero, and on the card when there is no card video.',
      type: 'file',
      group: 'card',
      options: { accept: VIDEO_ACCEPT },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'poster',
      title: 'Poster image',
      description:
        'The video’s last frame: the settled hero. Visitors who turn motion off see it in place of the video.',
      type: 'image',
      group: 'card',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'videoPortrait',
      title: 'Phone video',
      description: 'Optional. The same clip recorded at phone size (portrait). Phones play this one when it’s set.',
      type: 'file',
      group: 'card',
      options: { accept: VIDEO_ACCEPT },
    }),
    defineField({
      name: 'posterPortrait',
      title: 'Phone poster image',
      description: 'Optional. A still from the phone video.',
      type: 'image',
      group: 'card',
      options: { hotspot: true },
    }),
    defineField({
      name: 'cardVideo',
      title: 'Card video (iPad)',
      description:
        'The same intro recorded at iPad size held upright (820 by 1180 MP4, no sound, about 6 seconds, no scrolling), so the card shows the site as it really looks. It plays once on the home page and stops on the hero. Without it, the card plays the hero video.',
      type: 'file',
      group: 'card',
      options: { accept: VIDEO_ACCEPT },
    }),
    defineField({
      name: 'cardPoster',
      title: 'Card poster image',
      description: 'The card video’s last frame: the settled hero. Visitors who turn motion off see it in place of the video.',
      type: 'image',
      group: 'card',
      validation: (rule) =>
        rule.custom((value, context) =>
          context.document?.cardVideo && !value ? 'Add the card video’s last frame, or the card will play the hero video.' : true
        ),
    }),
    defineField({
      name: 'cardVideoLandscape',
      title: 'Card video (iPad, sideways)',
      description:
        'Optional. The same intro on the iPad held sideways (1180 by 820 MP4, no sound, about 6 seconds, no scrolling). Desktop screens show the iPad on its side playing this one; phones and tablets play the upright card video. Needs the upright card video too.',
      type: 'file',
      group: 'card',
      options: { accept: VIDEO_ACCEPT },
    }),
    defineField({
      name: 'cardPosterLandscape',
      title: 'Card poster image (sideways)',
      description: 'The sideways card video’s last frame: the settled hero.',
      type: 'image',
      group: 'card',
      validation: (rule) =>
        rule.custom((value, context) =>
          context.document?.cardVideoLandscape && !value ? 'Add the sideways card video’s last frame, or desktop screens will show the upright iPad.' : true
        ),
    }),
    defineField({
      // Stored as websiteUrl, the field's name from before the video card, so existing links carry over.
      name: 'websiteUrl',
      title: 'Live site',
      description: 'Optional. The published site’s address. Leave it empty if the site is no longer live.',
      type: 'url',
      group: 'card',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first',
      group: 'card',
      initialValue: 0,
    }),

    defineField({
      name: 'brief',
      title: 'The brief',
      description: 'What the client needed. Separate paragraphs with a blank line.',
      type: 'text',
      rows: 6,
      group: 'caseStudy',
    }),
    defineField({
      name: 'built',
      title: 'What we built',
      description: 'One sentence.',
      type: 'string',
      group: 'caseStudy',
    }),
    defineField({
      name: 'stack',
      title: 'Built with',
      description: 'For example: React, GSAP, Sanity and Cloudflare.',
      type: 'string',
      group: 'caseStudy',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      group: 'caseStudy',
      validation: (rule) => rule.integer().min(2000).max(2100),
    }),
    defineField({
      name: 'theme',
      title: 'Why it looks like this',
      description: 'How the design theme was chosen, and why. Separate paragraphs with a blank line.',
      type: 'text',
      rows: 6,
      group: 'caseStudy',
    }),
    defineField({
      name: 'themeNotes',
      title: 'Theme notes',
      description: 'The theme’s parts, such as Colour, Type and Motion: a label and one sentence each. Three fill a row.',
      type: 'array',
      group: 'caseStudy',
      validation: (rule) => rule.max(6),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'themeNote',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'text', title: 'Sentence', type: 'string', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'label', subtitle: 'text' } },
        }),
      ],
    }),
    defineField({
      name: 'chapters',
      title: 'Walkthrough',
      description: 'The parts of the site worth showing, in order: a title, what it does, and a clip of it.',
      type: 'array',
      group: 'caseStudy',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'chapter',
          title: 'Chapter',
          fields: [
            defineField({ name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'body',
              title: 'What it does',
              type: 'text',
              rows: 4,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'video',
              title: 'Video (laptop)',
              description: '16:10 MP4, no sound.',
              type: 'file',
              options: { accept: VIDEO_ACCEPT },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'poster',
              title: 'Poster image (laptop)',
              description: 'The video’s first frame.',
              type: 'image',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'videoPortrait',
              title: 'Video (phone)',
              description: 'Optional. Portrait MP4; shown beside the laptop clip.',
              type: 'file',
              options: { accept: VIDEO_ACCEPT },
            }),
            defineField({
              name: 'posterPortrait',
              title: 'Poster image (phone)',
              type: 'image',
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'body', media: 'poster' } },
        }),
      ],
    }),

    // The card used to frame the live site and these two screenshots. Kept read-only, and only
    // where a document still has them, so nothing uploaded before is lost.
    defineField({
      name: 'landscapeImage',
      title: 'Landscape Image',
      type: 'image',
      group: 'card',
      readOnly: true,
      hidden: ({ value }) => !value,
      deprecated: { reason: 'Replaced by the video and poster image. No longer shown on the site.' },
    }),
    defineField({
      name: 'portraitImage',
      title: 'Portrait Image',
      type: 'image',
      group: 'card',
      readOnly: true,
      hidden: ({ value }) => !value,
      deprecated: { reason: 'Replaced by the phone video and poster. No longer shown on the site.' },
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      poster: 'poster',
      legacy: 'landscapeImage',
    },
    prepare: ({ title, poster, legacy }) => ({ title, media: poster ?? legacy }),
  },
});
