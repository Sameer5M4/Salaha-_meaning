export interface IUserMasjid {
    userId: string; // User ID
    masjidId: string[]; // Masjid ID
    masjidIdsDetail: {
        masjidId: string; // Masjid ID
        isFavorite: boolean;
    }[]
}