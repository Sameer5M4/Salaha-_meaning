export interface IMasjid {
    masjidId: string;
    masjidName: string;
    masjidAddress: string;
    lat: string;
    lng: string;
    city: string;
    imageUrl: string;
    localLanguage: string;
    primaryLanguage: string;
    userId: string;
    isSurahFatihaEnabled:boolean,
    fcmToken?: string;
    tokens?: string[];
    credits?: {
        available?: number,        // ✅ Current usable credits
        total_purchased?: number,  // ✅ Lifetime purchase tracking
        total_used?: number,       // ✅ Usage analytics
        last_updated?: Date       // ✅ Data freshness
    };
    createdAt: Date;
    updatedAt: Date;
}
