
export interface ISalahHistory {
    masjidId: string;
    prayerType: string;
    salahMeaning: any;
    transcript: string
    audioPath: string;
    rakat: any;
    isRight?: boolean;
    localizations?: ISalahHistoryLocalization[];
    // message?: string;
    reason?: string;
    remark?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ISalahHistoryLocalization {
    languageCode: string;
    salahMeaning: string;
}
