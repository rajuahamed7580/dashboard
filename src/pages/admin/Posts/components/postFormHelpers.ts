import type { Post, PostImage } from '../../../../types';

export interface PostFormValues {
  title: string;
  slug: string;
  displayName: string;
  category: string;
  age: number;
  gender: string;
  ethnicity: string;
  height: string;
  bodyType: string;
  serviceType: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  donations: string;
  paymentMethods: string;
  mainImage: string;
  images: PostImage[];
  eyes: string;
  hair: string;
  hairLength: string;
  grooming: string;
  chest: string;
  piercings: boolean;
  tattoos: boolean;
  smoke: boolean;
  aboutNotice: string;
  aboutWarnings: string;
  noList: string;
  aboutContent: string;
  customAttributes: { key: string; value: string }[];
  workingHours: string;
  workingDays: string;
  scheduleNotice: string;
  screeningRequirements: string;
  depositRequired: boolean;
  depositAmount: string;
  screeningInstructions: string;
}

export const DEFAULT_POST_FORM: PostFormValues = {
  title: '',
  slug: '',
  displayName: '',
  category: 'Escort',
  age: 25,
  gender: 'Female',
  ethnicity: '',
  height: '',
  bodyType: '',
  serviceType: '',
  city: '',
  state: '',
  country: 'USA',
  phone: '',
  donations: '',
  paymentMethods: '',
  mainImage: '',
  images: [],
  eyes: '',
  hair: '',
  hairLength: '',
  grooming: '',
  chest: '',
  piercings: false,
  tattoos: false,
  smoke: false,
  aboutNotice: '',
  aboutWarnings: '',
  noList: '',
  aboutContent: '',
  customAttributes: [],
  workingHours: '',
  workingDays: '',
  scheduleNotice: '',
  screeningRequirements: '',
  depositRequired: false,
  depositAmount: '',
  screeningInstructions: ''
};

export function postToFormValues(p: Post): PostFormValues {
  return {
    title: p.title || '',
    slug: p.slug || '',
    displayName: p.displayName || '',
    category: p.category || 'Escort',
    age: p.age ?? 25,
    gender: p.gender || 'Female',
    ethnicity: p.ethnicity || '',
    height: p.height || '',
    bodyType: p.bodyType || '',
    serviceType: Array.isArray(p.serviceType) ? p.serviceType.join(', ') : '',
    city: p.location?.city || '',
    state: p.location?.state || '',
    country: p.location?.country || 'USA',
    phone: p.contact?.phone || '',
    donations: p.donations || '',
    paymentMethods: Array.isArray(p.paymentMethods) ? p.paymentMethods.join(', ') : '',
    mainImage: p.mainImage || '',
    images: p.images || [],
    eyes: p.attributes?.eyes || '',
    hair: p.attributes?.hair || '',
    hairLength: p.attributes?.hairLength || '',
    grooming: p.attributes?.grooming || '',
    chest: p.attributes?.chest || '',
    piercings: Boolean(p.attributes?.piercings),
    tattoos: Boolean(p.attributes?.tattoos),
    smoke: Boolean(p.attributes?.smoke),
    aboutNotice: p.aboutSection?.notice || '',
    aboutWarnings: p.aboutSection?.warnings || '',
    noList: Array.isArray(p.aboutSection?.noList) ? p.aboutSection.noList.join(', ') : '',
    aboutContent: p.aboutSection?.content || '',
    customAttributes: Array.isArray(p.attributes?.customAttributes) ? p.attributes.customAttributes : [],
    workingHours: p.scheduleSection?.workingHours || '',
    workingDays: Array.isArray(p.scheduleSection?.workingDays)
      ? p.scheduleSection.workingDays.join(', ')
      : '',
    scheduleNotice: p.scheduleSection?.notice || '',
    screeningRequirements: p.screeningSection?.requirements || '',
    depositRequired: p.screeningSection?.depositRequired ?? true,
    depositAmount: p.screeningSection?.depositAmount || '',
    screeningInstructions: p.screeningSection?.instructions || ''
  };
}

export function formValuesToPayload(form: PostFormValues): Record<string, unknown> {
  const imagesPayload =
    form.images.length > 0
      ? form.images
      : form.mainImage
      ? [{ url: form.mainImage, caption: 'Main photo', isMain: true }]
      : [];

  return {
    title: form.title.trim(),
    slug: form.slug.trim() || undefined,
    displayName: form.displayName.trim(),
    category: form.category.trim(),
    age: Number(form.age),
    gender: form.gender.trim(),
    ethnicity: form.ethnicity.trim(),
    height: form.height.trim(),
    bodyType: form.bodyType.trim(),
    serviceType: form.serviceType
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    mainImage: form.mainImage.trim() || imagesPayload[0]?.url || '',
    images: imagesPayload,
    location: {
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      formattedLocation: `${form.country.trim()} > ${form.state.trim()} > ${form.city.trim()} 📍`
    },
    contact: {
      phone: form.phone.trim()
    },
    donations: form.donations.trim(),
    paymentMethods: form.paymentMethods
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean),
    attributes: {
      eyes: form.eyes.trim(),
      hair: form.hair.trim(),
      hairLength: form.hairLength.trim(),
      grooming: form.grooming.trim(),
      chest: form.chest.trim(),
      piercings: form.piercings,
      tattoos: form.tattoos,
      smoke: form.smoke,
      customAttributes: form.customAttributes.filter((a) => a.key.trim() && a.value.trim())
    },
    aboutSection: {
      notice: form.aboutNotice,
      warnings: form.aboutWarnings,
      content: form.aboutContent,
      noList: form.noList
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    },
    scheduleSection: {
      workingHours: form.workingHours,
      notice: form.scheduleNotice,
      workingDays: form.workingDays
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    },
    screeningSection: {
      requirements: form.screeningRequirements,
      depositRequired: form.depositRequired,
      depositAmount: form.depositAmount,
      instructions: form.screeningInstructions
    }
  };
}
