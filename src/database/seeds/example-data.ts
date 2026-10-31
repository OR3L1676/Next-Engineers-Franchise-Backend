import type { EntityManager } from 'typeorm';
import dataSource from '../data-source';
import { isProduction } from '../../common/environment';
import type { LocalizedText } from '../../common/types/localized';
import { Country } from '../../sites/entities/country.entity';
import { Franchise } from '../../sites/entities/franchise.entity';
import { FranchiseLocation } from '../../sites/entities/franchise-location.entity';
import { FranchiseOffering } from '../../sites/entities/franchise-offering.entity';
import { FranchiseOfferingGroup } from '../../sites/entities/franchise-offering-group.entity';
import { GalleryItem } from '../../sites/entities/gallery-item.entity';
import { Partner } from '../../sites/entities/partner.entity';
import { SiteEvent } from '../../sites/entities/site-event.entity';
import { SiteText } from '../../sites/entities/site-text.entity';
import { Stat } from '../../sites/entities/stat.entity';
import { TeamMember } from '../../sites/entities/team-member.entity';
import { Testimonial } from '../../sites/entities/testimonial.entity';

// EXAMPLE content so every section of every level can be seen while developing:
//   - the example franchise /ro/demo ("Demo City"), with data for every section
//   - example rows for Romania's own sections (story, institutions, team…)
// Everything is flagged is_example and only shown when SHOW_EXAMPLE_DATA=true.
// It goes into the dev database (MODE=DEV); the script refuses MODE=PROD.
//
//   npm run seed:examples
//
// Safe to re-run: it first deletes all example rows, then inserts them again.
// Photos are free placeholders (Lorem Picsum / Unsplash, pravatar, placehold.co).

const t = (en: string, ro: string): LocalizedText => ({ en, ro });

const daysFromNow = (days: number, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const photo = (seed: string, width = 800, height = 600) =>
  `https://picsum.photos/seed/next-engineers-${seed}/${width}/${height}`;
const avatar = (n: number) => `https://i.pravatar.cc/400?img=${n}`;
const logo = (text: string) =>
  `https://placehold.co/240x120/png?text=${encodeURIComponent(text)}`;
// A short CC0 sample clip (MDN), to see a hero video with its photo as poster
const SAMPLE_VIDEO =
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

type GroupSeed = [
  ageRange: string | null,
  schedule: LocalizedText,
  location: FranchiseLocation | null,
];

const SECTION_ENTITIES = [
  TeamMember,
  SiteEvent,
  Testimonial,
  GalleryItem,
  Partner,
  SiteText,
  Stat,
];

const deleteExamples = async (manager: EntityManager) => {
  for (const entity of SECTION_ENTITIES) {
    await manager.delete(entity, { isExample: true });
  }
  // Cascades to its locations, offerings, groups and section rows
  await manager.delete(Franchise, { isExample: true });
};

const seedDemoFranchise = async (manager: EntityManager, country: Country) => {
  const franchise = await manager.save(
    manager.create(Franchise, {
      country,
      slug: 'demo',
      isExample: true,
      city: t('Demo City', 'Orașul Demo'),
      areas: {
        en: ['Centre', 'North', 'South'],
        ro: ['Centru', 'Nord', 'Sud'],
      },
      // Its own languages (the country has ro + en): Hebrew shows the
      // right-to-left layout; DB texts (only en/ro) fall back to Romanian
      defaultLanguage: 'ro',
      languages: ['ro', 'en', 'he'],
      // example.com never receives mail, so test inquiries go nowhere real
      contactEmail: 'demo@example.com',
      additionalEmails: ['demo-team@example.com'],
      phone: '+40 700 000 001',
      whatsapp: '+40700000001',
      calendlyUrl:
        'https://calendly.com/nextengineersglobal/15-minute-intro-call',
      address: 'Strada Exemplu 10, Orașul Demo',
      latitude: 45.7983,
      longitude: 24.1256,
      socials: {
        facebook: 'https://example.com/demo/facebook',
        instagram: 'https://example.com/demo/instagram',
        youtube: 'https://example.com/demo/youtube',
        tiktok: 'https://example.com/demo/tiktok',
        linkedin: 'https://example.com/demo/linkedin',
      },
      heroVideoUrl: SAMPLE_VIDEO,
      heroImageUrl: photo('demo-hero', 1600, 900),
    }),
  );
  const owner = { franchise, isExample: true };

  const [center, school, kindergarten] = await manager.save(
    [
      {
        kind: 'own_center' as const,
        name: t('Next Engineers Demo Center', 'Centrul Next Engineers Demo'),
        address: 'Strada Exemplu 10, Orașul Demo',
        latitude: 45.7983,
        longitude: 24.1256,
      },
      {
        kind: 'school' as const,
        name: t('Demo Middle School', 'Școala Gimnazială Demo'),
        address: 'Bulevardul Școlii 5, Orașul Demo',
        latitude: 45.8061,
        longitude: 24.1462,
      },
      {
        kind: 'kindergarten' as const,
        name: t('Demo Kindergarten', 'Grădinița Demo'),
        address: 'Strada Florilor 3, Orașul Demo',
        latitude: 45.7891,
        longitude: 24.1103,
      },
    ].map((location, index) =>
      manager.create(FranchiseLocation, {
        ...location,
        franchise,
        sortOrder: index,
      }),
    ),
  );

  // [itemKey, groups]; a group is [ageRange, schedule, location]
  const programs: [string, GroupSeed[]][] = [
    [
      'mamageniusLogo',
      [
        ['4-6', t('Monday, 17:00–18:00', 'Luni, 17:00–18:00'), center],
        ['4-6', t('Thursday, 16:00–17:00', 'Joi, 16:00–17:00'), kindergarten],
      ],
    ],
    [
      'crazyInventorsLogo',
      [['6-8', t('Tuesday, 17:00–18:15', 'Marți, 17:00–18:15'), center]],
    ],
    [
      'inventorsSquaredLogo',
      [
        ['8-11', t('Wednesday, 17:00–18:15', 'Miercuri, 17:00–18:15'), center],
        ['8-11', t('Saturday, 10:00–11:15', 'Sâmbătă, 10:00–11:15'), center],
      ],
    ],
    [
      'robologieLogo',
      [['8-11', t('Thursday, 14:00–15:00', 'Joi, 14:00–15:00'), school]],
    ],
    [
      'firstGradesLogo',
      [['6-8', t('Monday, 13:00–13:45', 'Luni, 13:00–13:45'), school]],
    ],
    [
      'secondGradesLogo',
      [['8-11', t('Wednesday, 13:00–13:45', 'Miercuri, 13:00–13:45'), school]],
    ],
  ];
  const workshops: [string, GroupSeed[]][] = [
    ['steamWorkshopImg', [['5-12', t('On request', 'La cerere'), school]]],
    [
      'summerCampWorkshopImg',
      [
        [
          '6-12',
          t(
            'July–August, weekdays 9:00–15:00',
            'Iulie–August, zilnic 9:00–15:00',
          ),
          center,
        ],
      ],
    ],
    [
      'birthdayWorkshopImg',
      [['5-10', t('Saturdays and Sundays', 'Sâmbătă și duminică'), center]],
    ],
    ['goldenAgeWorkshopImg', [['60+', t('On request', 'La cerere'), center]]],
    [
      'dreamBuildersWorkshopImg',
      [['7-12', t('Fridays, 16:00–18:00', 'Vineri, 16:00–18:00'), school]],
    ],
    [
      'teamworkWorkshopImg',
      [
        [
          '18+',
          t('On request, for companies', 'La cerere, pentru firme'),
          center,
        ],
      ],
    ],
  ];

  const offerings = [
    ...programs.map(([itemKey, groups]) => ({
      type: 'program' as const,
      itemKey,
      groups,
    })),
    ...workshops.map(([itemKey, groups]) => ({
      type: 'workshop' as const,
      itemKey,
      groups,
    })),
  ];
  for (const [index, { type, itemKey, groups }] of offerings.entries()) {
    const offering = await manager.save(
      manager.create(FranchiseOffering, {
        franchise,
        type,
        itemKey,
        // One closed program, to see the button hidden
        registrationOpen: itemKey !== 'secondGradesLogo',
        sortOrder: index,
      }),
    );
    await manager.save(
      groups.map(([ageRange, schedule, location], groupIndex) =>
        manager.create(FranchiseOfferingGroup, {
          offering,
          ageRange,
          schedule,
          location,
          sortOrder: groupIndex,
        }),
      ),
    );
  }

  await manager.save(
    manager.create(SiteText, {
      ...owner,
      key: 'story',
      text: t(
        "I'm Ana, a mechanical engineer and mother of two. When my son started building robots out of cardboard, I looked for a place where he could learn engineering through play – and found Next Engineers. In 2022 I brought the method to Demo City. Today our team of instructors teaches hundreds of children every week, in our own center and in partner schools and kindergartens.\n\nOur goal is simple: children who love to learn, ask questions and are not afraid to try again.",
        'Sunt Ana, inginer mecanic și mamă a doi copii. Când fiul meu a început să construiască roboți din carton, am căutat un loc unde să învețe inginerie prin joacă – și am găsit Next Engineers. În 2022 am adus metoda în Orașul Demo. Astăzi, echipa noastră de instructori predă sute de copii în fiecare săptămână, în centrul nostru și în școli și grădinițe partenere.\n\nScopul nostru e simplu: copii care iubesc să învețe, să pună întrebări și nu se tem să încerce din nou.',
      ),
    }),
  );

  await manager.save(
    [
      ['350+', t('Kids taught', 'Copii instruiți')],
      ['6', t('Partner schools', 'Școli partenere')],
      ['4', t('Years in Demo City', 'Ani în Orașul Demo')],
      ['12', t('Programs & workshops', 'Programe și ateliere')],
    ].map(([value, label], index) =>
      manager.create(Stat, {
        ...owner,
        value: value as string,
        label: label as LocalizedText,
        sortOrder: index,
      }),
    ),
  );

  await manager.save(
    [
      {
        name: 'Ana Popescu',
        isLead: true,
        role: t('Franchise owner', 'Proprietar franciză'),
        bio: t(
          'Mechanical engineer and mother of two. Brought Next Engineers to Demo City in 2022.',
          'Inginer mecanic și mamă a doi copii. A adus Next Engineers în Orașul Demo în 2022.',
        ),
        photoUrl: avatar(47),
      },
      {
        name: 'Mihai Ionescu',
        isLead: false,
        role: t('Robotics instructor', 'Instructor de robotică'),
        bio: t(
          'Computer science student who has been building robots since age 10.',
          'Student la informatică, construiește roboți de la 10 ani.',
        ),
        photoUrl: avatar(12),
      },
      {
        name: 'Elena Dobre',
        isLead: false,
        role: t('Early-years instructor', 'Instructor pentru preșcolari'),
        bio: t(
          'Kindergarten teacher who leads Mama’s Genius for our youngest engineers.',
          'Educatoare care predă Mama’s Genius celor mai mici ingineri.',
        ),
        photoUrl: avatar(32),
      },
    ].map((member, index) =>
      manager.create(TeamMember, { ...owner, ...member, sortOrder: index }),
    ),
  );

  await manager.save(
    [
      {
        kind: 'open_day' as const,
        title: t(
          'Open day: try a free lesson',
          'Zi porților deschise: lecție gratuită',
        ),
        description: t(
          'Come with your child, build a model together and meet our instructors.',
          'Veniți cu copilul, construiți împreună un model și cunoașteți instructorii.',
        ),
        startsAt: daysFromNow(10, 11),
        endsAt: daysFromNow(10, 14),
        location: center,
        imageUrl: photo('event-open-day'),
      },
      {
        kind: 'workshop' as const,
        title: t(
          'STEAM workshop: build a catapult',
          'Atelier STEAM: construiește o catapultă',
        ),
        description: t(
          'A 2-hour workshop for ages 7–11 about levers and forces.',
          'Atelier de 2 ore pentru vârste 7–11 despre pârghii și forțe.',
        ),
        startsAt: daysFromNow(24, 10),
        endsAt: daysFromNow(24, 12),
        location: center,
        imageUrl: photo('event-workshop'),
        itemKey: 'steamWorkshopImg',
      },
      {
        kind: 'camp' as const,
        title: t(
          'Summer camp: young inventors',
          'Tabără de vară: tinerii inventatori',
        ),
        description: t(
          'Two weeks of building, experiments and outdoor play. Lunch included.',
          'Două săptămâni de construcții, experimente și joacă în aer liber. Prânz inclus.',
        ),
        startsAt: daysFromNow(60, 9),
        endsAt: daysFromNow(73, 15),
        location: center,
        imageUrl: photo('event-camp'),
        itemKey: 'summerCampWorkshopImg',
      },
      {
        // Held outside our locations: shown with a street address instead
        kind: 'other' as const,
        title: t(
          'Science fair at the City Hall',
          'Târgul de științe de la Primărie',
        ),
        description: t(
          'Our students show their robots and bridges. Free entry for families.',
          'Elevii noștri își prezintă roboții și podurile. Intrare liberă pentru familii.',
        ),
        startsAt: daysFromNow(38, 12),
        endsAt: daysFromNow(38, 17),
        address: 'Piața Mare 1, Orașul Demo',
        imageUrl: photo('event-fair'),
        itemKey: 'dreamBuildersWorkshopImg',
      },
    ].map((event, index) =>
      manager.create(SiteEvent, { ...owner, ...event, sortOrder: index }),
    ),
  );

  await manager.save(
    [
      {
        authorName: 'Ioana M.',
        authorDetail: t('Mother of Luca, 7', 'Mama lui Luca, 7 ani'),
        quote: t(
          'Luca counts the days until his next lesson. He explains to us how bridges hold!',
          'Luca numără zilele până la următoarea lecție. Ne explică acum cum rezistă podurile!',
        ),
        rating: 5,
        photoUrl: avatar(5),
      },
      {
        authorName: 'Andrei P.',
        authorDetail: t('Father of Maria, 9', 'Tatăl Mariei, 9 ani'),
        quote: t(
          'The best after-school activity we tried. Maria became much more confident.',
          'Cea mai bună activitate after-school pe care am încercat-o. Maria a devenit mult mai încrezătoare.',
        ),
        rating: 5,
        photoUrl: avatar(53),
      },
      {
        authorName: 'Simona R.',
        authorDetail: t('Mother of twins, 5', 'Mama a doi gemeni, 5 ani'),
        quote: t(
          'Warm instructors and very well-organized groups. Highly recommended.',
          'Instructori calzi și grupe foarte bine organizate. Recomand cu căldură.',
        ),
        rating: 4,
        photoUrl: avatar(25),
      },
    ].map((testimonial, index) =>
      manager.create(Testimonial, {
        ...owner,
        ...testimonial,
        sortOrder: index,
      }),
    ),
  );

  await manager.save(
    [
      t('Building a bridge from straws', 'Construim un pod din paie'),
      t('Our first robot', 'Primul nostru robot'),
      t('Summer camp 2025', 'Tabăra de vară 2025'),
      t('Experiments with magnets', 'Experimente cu magneți'),
      t('Graduation day', 'Ziua absolvirii'),
      t('Teamwork challenge', 'Provocare în echipă'),
    ].map((caption, index) =>
      manager.create(GalleryItem, {
        ...owner,
        imageUrl: photo(`gallery-${index + 1}`),
        caption,
        sortOrder: index,
      }),
    ),
  );

  await manager.save(
    [
      { name: 'Școala Gimnazială Demo', kind: 'school' as const },
      { name: 'Grădinița Demo', kind: 'kindergarten' as const },
      { name: 'Primăria Orașului Demo', kind: 'municipality' as const },
      { name: 'Demo Tech SRL', kind: 'company' as const },
    ].map((partner, index) =>
      manager.create(Partner, {
        ...owner,
        ...partner,
        logoUrl: logo(partner.name),
        websiteUrl: 'https://example.com',
        sortOrder: index,
      }),
    ),
  );
};

const seedCountryExamples = async (
  manager: EntityManager,
  country: Country,
) => {
  const owner = { country, isExample: true };

  await manager.save([
    manager.create(SiteText, {
      ...owner,
      key: 'story',
      text: t(
        'Next Engineers came to Romania in 2022 with one franchise. Today local teams bring experiential STEAM learning to children in several cities, in our own centers and in partner schools and kindergartens.',
        'Next Engineers a venit în România în 2022, cu o singură franciză. Astăzi, echipe locale aduc învățarea STEAM experiențială copiilor din mai multe orașe, în centrele noastre și în școli și grădinițe partenere.',
      ),
    }),
    manager.create(SiteText, {
      ...owner,
      key: 'institutions',
      text: t(
        'We run STEAM programs inside schools, kindergartens and municipal centers: weekly after-school classes, one-off workshops and teacher training. We bring all the materials and trained instructors; you provide the room and the children.',
        'Desfășurăm programe STEAM în școli, grădinițe și centre municipale: cursuri săptămânale after-school, ateliere punctuale și formare pentru profesori. Aducem toate materialele și instructori pregătiți; dumneavoastră oferiți sala și copiii.',
      ),
    }),
  ]);

  await manager.save(
    [
      ['1,200+', t('Kids in Romania', 'Copii în România')],
      ['3', t('Cities', 'Orașe')],
      ['15', t('Partner schools', 'Școli partenere')],
    ].map(([value, label], index) =>
      manager.create(Stat, {
        ...owner,
        value: value as string,
        label: label as LocalizedText,
        sortOrder: index,
      }),
    ),
  );

  await manager.save(
    [
      {
        name: 'Radu Marin',
        isLead: true,
        role: t('Country manager, Romania', 'Manager de țară, România'),
        bio: t(
          'Coordinates the Next Engineers franchises and school partnerships in Romania.',
          'Coordonează francizele Next Engineers și parteneriatele cu școlile din România.',
        ),
        photoUrl: avatar(15),
      },
      {
        name: 'Cristina Vlad',
        isLead: false,
        role: t('Training coordinator', 'Coordonator de formare'),
        bio: t(
          'Trains every new Next Engineers instructor in Romania.',
          'Formează fiecare nou instructor Next Engineers din România.',
        ),
        photoUrl: avatar(44),
      },
    ].map((member, index) =>
      manager.create(TeamMember, { ...owner, ...member, sortOrder: index }),
    ),
  );

  await manager.save(
    [
      { name: 'Ministerul Educației (exemplu)', kind: 'municipality' as const },
      { name: 'Rețeaua Școlilor Demo', kind: 'school' as const },
      { name: 'Fundația Exemplu', kind: 'other' as const },
    ].map((partner, index) =>
      manager.create(Partner, {
        ...owner,
        ...partner,
        logoUrl: logo(partner.name),
        websiteUrl: 'https://example.com',
        sortOrder: index,
      }),
    ),
  );
};

const run = async () => {
  // Example rows belong in the dev database only
  if (isProduction()) {
    throw new Error('seed:examples refuses to run with MODE=PROD.');
  }
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (manager) => {
      const romania = await manager.findOneOrFail(Country, {
        where: { code: 'ro' },
      });
      await deleteExamples(manager);
      await seedDemoFranchise(manager, romania);
      await seedCountryExamples(manager, romania);
    });
    console.log(
      'Example data seeded: /ro/demo + Romania example sections. ' +
        'Visible only with SHOW_EXAMPLE_DATA=true.',
    );
  } finally {
    await dataSource.destroy();
  }
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
