import dataSource from '../data-source';
import { Franchise } from '../../sites/entities/franchise.entity';
import {
  FranchiseLocation,
  type LocationKind,
} from '../../sites/entities/franchise-location.entity';
import { FranchiseOffering } from '../../sites/entities/franchise-offering.entity';
import type { LocalizedText } from '../../common/types/localized';

// PLACEHOLDER data for developing the Brașov franchise site. Replace it with
// real details before Phase 2 goes live. Run manually (never by migrations):
//   npm run seed:brasov-test
// Safe to re-run: profile fields and offerings are overwritten, and only
// locations whose English name ends with "(test)" are replaced.

const TEST_SUFFIX = '(test)';

const BRASOV_CENTER = { latitude: 45.6427, longitude: 25.5887 };

const profile: Partial<Franchise> = {
  areas: {
    ro: ['Brașov', 'Săcele', 'Ghimbav'],
    en: ['Brasov', 'Sacele', 'Ghimbav'],
  },
  phone: '+40 700 000 000',
  whatsapp: '+40700000000',
  // HQ's booking page, already used by the (disabled) Contact page
  calendlyUrl: 'https://calendly.com/nextengineersglobal/15-minute-intro-call',
  address: `Strada Exemplu 1, Brașov ${TEST_SUFFIX}`,
  ...BRASOV_CENTER,
  // Next Engineers' global pages (front/src/constants/socials.ts) until Brașov has its own
  socials: {
    facebook: 'https://www.facebook.com/Next.Engineers.group/',
    instagram: 'https://www.instagram.com/next_engineers_group/',
    linkedin: 'https://www.linkedin.com/in/nextengineersltd/',
    youtube: 'https://www.youtube.com/@next_engineers',
    tiktok: 'https://www.tiktok.com/@next_engineers',
  },
  // The home page's current opening video
  heroVideoUrl:
    'https://video.wixstatic.com/video/03355b_f6bcd12ab7f341878bb0d21b0e0bfbec/1080p/mp4/file.mp4',
  stats: { kidsTaught: 100, schools: 2, yearsActive: 1 },
  // contactEmail and additionalEmails are left untouched on purpose: contact-form
  // submissions are sent to them, so a fake address would receive real leads.
};

const locations: {
  kind: LocationKind;
  name: LocalizedText;
  address: string;
  latitude: number;
  longitude: number;
}[] = [
  {
    kind: 'own_center',
    name: {
      ro: `Centrul Next Engineers Brașov ${TEST_SUFFIX}`,
      en: `Next Engineers Brasov Center ${TEST_SUFFIX}`,
    },
    address: `Strada Exemplu 1, Brașov ${TEST_SUFFIX}`,
    ...BRASOV_CENTER,
  },
  {
    kind: 'school',
    name: {
      ro: `Școala parteneră ${TEST_SUFFIX}`,
      en: `Partner school ${TEST_SUFFIX}`,
    },
    address: `Strada Exemplu 2, Brașov ${TEST_SUFFIX}`,
    latitude: 45.6556,
    longitude: 25.6108,
  },
];

// Ages follow the programs' content (grades 1–2 ≈ ages 6–8, grades 3–5 ≈ 8–11)
const offeringDetails: Record<
  string,
  {
    ageRange: string | null;
    schedule: LocalizedText;
    location: LocationKind | null;
  }
> = {
  mamageniusLogo: {
    ageRange: '4-6',
    schedule: { ro: 'Luni, 17:00–18:00', en: 'Monday, 17:00–18:00' },
    location: 'own_center',
  },
  crazyInventorsLogo: {
    ageRange: '6-8',
    schedule: { ro: 'Marți, 17:00–18:15', en: 'Tuesday, 17:00–18:15' },
    location: 'own_center',
  },
  inventorsSquaredLogo: {
    ageRange: '8-11',
    schedule: { ro: 'Miercuri, 17:00–18:15', en: 'Wednesday, 17:00–18:15' },
    location: 'own_center',
  },
  robologieLogo: {
    ageRange: '8-11',
    schedule: { ro: 'Joi, 14:00–15:00', en: 'Thursday, 14:00–15:00' },
    location: 'school',
  },
  firstGradesLogo: {
    ageRange: '6-8',
    schedule: { ro: 'Luni, 13:00–13:45', en: 'Monday, 13:00–13:45' },
    location: 'school',
  },
  secondGradesLogo: {
    ageRange: '8-11',
    schedule: { ro: 'Miercuri, 13:00–13:45', en: 'Wednesday, 13:00–13:45' },
    location: 'school',
  },
  steamWorkshopImg: {
    ageRange: '5-12',
    schedule: { ro: 'La cerere', en: 'On request' },
    location: null,
  },
  summerCampWorkshopImg: {
    ageRange: '6-12',
    schedule: { ro: 'Iulie–August', en: 'July–August' },
    location: 'own_center',
  },
  birthdayWorkshopImg: {
    ageRange: '5-10',
    schedule: { ro: 'Sâmbătă și duminică', en: 'Saturdays and Sundays' },
    location: 'own_center',
  },
  goldenAgeWorkshopImg: {
    ageRange: '60+',
    schedule: { ro: 'La cerere', en: 'On request' },
    location: null,
  },
  dreamBuildersWorkshopImg: {
    ageRange: null,
    schedule: { ro: 'La cerere', en: 'On request' },
    location: null,
  },
  teamworkWorkshopImg: {
    ageRange: null,
    schedule: { ro: 'La cerere', en: 'On request' },
    location: null,
  },
};

const run = async () => {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      const franchise = await manager.findOneOrFail(Franchise, {
        where: { slug: 'brasov', country: { code: 'ro' } },
        relations: { locations: true, offerings: true },
      });

      await manager.save(Franchise, { ...franchise, ...profile });

      const oldTestLocations = franchise.locations.filter((location) =>
        location.name.en?.endsWith(TEST_SUFFIX),
      );
      await manager.remove(oldTestLocations);

      const savedLocations = await manager.save(
        locations.map((location, index) =>
          manager.create(FranchiseLocation, {
            ...location,
            franchise,
            sortOrder: index,
          }),
        ),
      );
      const locationByKind = new Map(
        savedLocations.map((location) => [location.kind, location]),
      );

      for (const offering of franchise.offerings) {
        const details = offeringDetails[offering.itemKey];
        if (!details) continue;

        await manager.save(FranchiseOffering, {
          ...offering,
          ageRange: details.ageRange,
          schedule: details.schedule,
          location: details.location
            ? (locationByKind.get(details.location) ?? null)
            : null,
        });
      }

      console.log(
        `Brașov test data applied: ${savedLocations.length} locations, ` +
          `${franchise.offerings.length} offerings updated.`,
      );
    });
  } finally {
    await dataSource.destroy();
  }
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
