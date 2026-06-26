import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest)


{
    const { placeName, photoIndex = 0 } = await req.json();
    const apiKey = process.env.GOOGLE_PLACE_API_KEY;

    if (!apiKey) {
        return NextResponse.json({ error: 'Google Places API key is missing' }, { status: 500 });
    }

    if (!placeName) {
        return NextResponse.json({ error: 'Place name is required' }, { status: 400 });
    }

    const BASE_URL = 'https://places.googleapis.com/v1/places:searchText';
    const config = {
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'places.photos,places.displayName,places.id'
        }
    };
    try {
        const result = await axios.post(BASE_URL, { textQuery: placeName }, config);

        const places = result?.data?.places;
        if (!places || places.length === 0) {
            return NextResponse.json({ error: 'No places found' });
        }

        const photos = places.flatMap((place: any) => place?.photos ?? []);
        const selectedPhotoIndex = Math.abs(Number(photoIndex) || 0) % Math.max(photos.length, 1);
        const placeRefName = photos[selectedPhotoIndex]?.name;
        if (!placeRefName) {
            return NextResponse.json({ error: 'No photo found' });
        }

        const photoUrl = `/api/google-place-photo?name=${encodeURIComponent(placeRefName)}`;
        return NextResponse.json({ photoUrl });
    } catch (e) {
        return NextResponse.json({ error:String(e)});
    }
}
