import { emptyData, type AppData, type Profile, type Wellbeing } from '@/domain/model';

export const profile: Profile = { personName: 'Rosa', carerName: 'Ana', carerPhone: '55 0000 0000', emergencyNumber: '911', pin: '1234', support: 'moderado', textSize: 'normal' };
export const data = (over: Partial<AppData> = {}): AppData => ({ ...emptyData, profile, ...over });
export const day = (date: string, over: Partial<Wellbeing> = {}): Wellbeing => ({ date, mood: 'calma', sleep: 'bien', appetite: 'bien', suddenConfusion: false, ...over });
